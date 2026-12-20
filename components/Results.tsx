"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { totalFor, type BreakEvenSeriesPoint, type EstimateResult } from "@/lib/calculator";
import { RESERVED_IAAS, SYSTEM } from "@/lib/config";
import { formatINR } from "@/lib/format";
import { downloadReportPdf } from "@/lib/pdf";

interface Props {
  result: EstimateResult;
  defaultSaveName?: string;
  scenarioId?: string;
}

const CLOUD_KEYS: Record<string, keyof BreakEvenSeriesPoint> = {
  "On-demand IaaS": "onDemandIaaS",
  "Reserved IaaS": "reservedIaaS",
  PaaS: "paas",
  SaaS: "saas",
};

function compactINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${value}`;
}

export default function Results({ result, defaultSaveName = "", scenarioId }: Props) {
  const [saveName, setSaveName] = useState(defaultSaveName);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(scenarioId ?? null);
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    setSavedId(scenarioId ?? null);
    setSaveError(null);
    setCopied(false);
    if (!scenarioId) setSaveName("");
  }, [result, scenarioId]);

  const { costs, recommendation, elasticity, mixedPlan, breakEven, workload } = result;

  const costChartData = useMemo(
    () =>
      costs.options.map((o) => ({
        option: o.option.replace("On-demand IaaS", "On-demand").replace("Reserved IaaS", "Reserved"),
        Compute: o.compute,
        Storage: o.storage,
        Transfer: o.transfer,
      })),
    [costs.options]
  );

  const elasticityData = useMemo(
    () =>
      elasticity.hourly.map((h) => ({
        ...h,
        label: `${h.hour}:00`,
        fixed: elasticity.peakInstances,
      })),
    [elasticity]
  );

  const cheapestCloud = useMemo(() => {
    const cloud = costs.options.filter((o) => o.option !== "On-premise");
    return cloud.reduce((best, o) => (o.total < best.total ? o : best), cloud[0]);
  }, [costs.options]);

  const breakEvenKey = CLOUD_KEYS[cheapestCloud?.option ?? ""] ?? "onDemandIaaS";

  const saveScenario = async () => {
    setSaveError(null);
    const name = saveName.trim();
    if (!name) {
      setSaveError("Give the scenario a name first.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, workload }),
      });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.details ? ` (${data.details})` : "";
        setSaveError(`${data.error ?? "Could not save the scenario."}${detail}`);
        return;
      }
      setSavedId(data.scenario.id as string);
    } catch {
      setSaveError("Could not reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = savedId
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/scenario/${savedId}`
    : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const exportPdf = async () => {
    setPdfLoading(true);
    setPdfError(null);
    try {
      await downloadReportPdf(result, saveName.trim() || defaultSaveName || "CloudWise scenario");
    } catch {
      setPdfError("Could not create the PDF. Try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div>
      <section className="card rec-card">
        <div className="row-between">
          <h2>Recommendation</h2>
          <div className="row-gap">
            <button type="button" className="btn btn-secondary" onClick={exportPdf} disabled={pdfLoading}>
              {pdfLoading ? "Preparing PDF..." : "Export PDF report"}
            </button>
          </div>
        </div>
        {pdfError && <p className="notice notice-error">{pdfError}</p>}
        <div className="rec-pills">
          <div className="rec-pill">
            <span className="muted small">Service model</span>
            <strong>{recommendation.serviceModel}</strong>
          </div>
          <div className="rec-pill">
            <span className="muted small">Deployment model</span>
            <strong style={{ textTransform: "capitalize" }}>{recommendation.deploymentModel}</strong>
          </div>
          <div className="rec-pill">
            <span className="muted small">Cheapest option</span>
            <strong>
              {costs.cheapest} ({formatINR(totalFor(costs.options, costs.cheapest))}/month)
            </strong>
          </div>
        </div>
        <ul className="reason-list">
          {recommendation.reasons.map((reason, i) => (
            <li key={i}>{reason}</li>
          ))}
        </ul>
        <p className="muted small">
          Every rule is explained on the <Link href="/how-we-decide" className="link">How we decide</Link> page.
        </p>
      </section>

      <section className="card">
        <h2>Monthly cost comparison</h2>
        <p className="muted small">
          {SYSTEM.daysPerMonth}-day month = {SYSTEM.hoursPerMonth} hours. Storage and transfer are shown separately and
          added to every option.
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Option</th>
                <th className="num">Compute</th>
                <th className="num">Storage</th>
                <th className="num">Data transfer</th>
                <th className="num">Total / month</th>
              </tr>
            </thead>
            <tbody>
              {costs.options.map((o) => (
                <tr key={o.option} className={o.option === costs.cheapest ? "row-best" : ""}>
                  <td>
                    <strong>{o.option}</strong>
                    {o.option === costs.cheapest && <span className="badge">Cheapest</span>}
                    {o.note && <div className="muted small">{o.note}</div>}
                  </td>
                  <td className="num">{formatINR(o.compute)}</td>
                  <td className="num">{formatINR(o.storage)}</td>
                  <td className="num">{formatINR(o.transfer)}</td>
                  <td className="num">
                    <strong>{formatINR(o.total)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={costChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="option" tick={{ fontSize: 12 }} interval={0} />
              <YAxis tickFormatter={(v) => compactINR(Number(v))} width={70} />
              <Tooltip formatter={(value: any) => formatINR(Number(value))} />
              <Legend />
              <Bar dataKey="Compute" stackId="cost" fill="#2563eb" />
              <Bar dataKey="Storage" stackId="cost" fill="#f59e0b" />
              <Bar dataKey="Transfer" stackId="cost" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card">
        <h2>Elasticity simulator ({SYSTEM.hoursPerDay} hours)</h2>
        <div className="stats">
          <div className="stat">
            <span className="muted small">Peak traffic</span>
            <strong>{elasticity.peakRps} req/s</strong>
          </div>
          <div className="stat">
            <span className="muted small">Peak instances needed</span>
            <strong>{elasticity.peakInstances}</strong>
          </div>
          <div className="stat">
            <span className="muted small">Over-provisioning waste</span>
            <strong>{elasticity.overProvisioningWastePct}%</strong>
          </div>
          <div className="stat">
            <span className="muted small">Money saved by scaling (per month)</span>
            <strong>{formatINR(elasticity.moneySavedByScaling)}</strong>
          </div>
          <div className="stat">
            <span className="muted small">SLA breach hours</span>
            <strong>{elasticity.breachCount}</strong>
          </div>
        </div>
        <p className="muted small">
          The {SYSTEM.hoursPerDay}-hour curve repeats every day for the {SYSTEM.daysPerMonth}-day month. Fixed
          provisioning means running <strong>{elasticity.peakInstances}</strong> IaaS VM instance(s) for all{" "}
          {SYSTEM.hoursPerDay} hours to cover the peak. Blue bars show the instances needed each hour at{" "}
          {SYSTEM.targetUtilisation * 100}% target utilisation. Red bars are SLA breach hours caused by the{" "}
          {SYSTEM.scaleUpDelayHours}-hour scale-up delay.
        </p>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={elasticityData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} />
              <YAxis allowDecimals={false} width={35} />
              <Tooltip
                formatter={(value: any, name: any) => [value, String(name)]}
                labelFormatter={(label) => `Hour ${label}`}
              />
              <Legend />
              <Bar dataKey="required" name="Instances needed">
                {elasticityData.map((entry) => (
                  <Cell key={entry.hour} fill={entry.breach ? "#dc2626" : "#2563eb"} />
                ))}
              </Bar>
              <Line
                type="stepAfter"
                dataKey="available"
                name={`Available (with ${SYSTEM.scaleUpDelayHours}h delay)`}
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
              <Line type="stepAfter" dataKey="fixed" name="Fixed provisioning for peak" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <h3>SLA breach hours from the scale-up delay</h3>
        {elasticity.breachHours.length === 0 ? (
          <p className="notice notice-success">No SLA breach hours. The available instances cover every hour.</p>
        ) : (
          <ul className="breach-list">
            {elasticity.hourly
              .filter((h) => h.breach)
              .map((h) => (
                <li key={h.hour}>
                  <strong>Hour {h.hour}:00</strong> — {h.rps} req/s needs {h.required} instance(s), only{" "}
                  {h.available} available because the new instance starts serving in the next hour.
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Mixed plan: reserved base + on-demand peaks</h2>
        <p className="muted small">
          The cheapest mix is found automatically. Reserved instances are paid for all {SYSTEM.hoursPerMonth} hours
          at {RESERVED_IAAS.discount * 100}% off, and on-demand instances cover hours above the reserved baseline.
        </p>
        <div className="stats">
          <div className="stat">
            <span className="muted small">Reserved baseline</span>
            <strong>{mixedPlan.reservedInstances} VM(s)</strong>
          </div>
          <div className="stat">
            <span className="muted small">Reserved cost</span>
            <strong>{formatINR(mixedPlan.reservedMonthly)}</strong>
          </div>
          <div className="stat">
            <span className="muted small">On-demand hours (per month)</span>
            <strong>{mixedPlan.onDemandInstanceHours}</strong>
          </div>
          <div className="stat">
            <span className="muted small">On-demand cost</span>
            <strong>{formatINR(mixedPlan.onDemandMonthly)}</strong>
          </div>
          <div className="stat stat-best">
            <span className="muted small">Mixed plan total / month</span>
            <strong>{formatINR(mixedPlan.totalMonthly)}</strong>
          </div>
        </div>
        <p className="small">
          Saves <strong>{formatINR(Math.max(0, mixedPlan.savingVsOnDemand))}</strong> vs all on-demand (
          {formatINR(mixedPlan.pureOnDemandMonthly)}) and{" "}
          <strong>{formatINR(Math.max(0, mixedPlan.savingVsReserved))}</strong> vs all reserved (
          {formatINR(mixedPlan.pureReservedMonthly)}).
        </p>
      </section>

      <section className="card">
        <h2>On-premise break-even</h2>
        <p className="muted small">
          On-premise costs {formatINR(breakEven.onPremiseOneTime)} one-time plus{" "}
          {formatINR(breakEven.onPremiseMonthlyUpkeep)}/month for power, upkeep, storage and transfer. This chart compares
          cumulative spend with <strong>{cheapestCloud?.option}</strong> (cheapest cloud option) over{" "}
          {breakEven.months} months.
        </p>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={breakEven.series} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} tickFormatter={(m) => `M${m}`} />
              <YAxis tickFormatter={(v) => compactINR(Number(v))} width={65} />
              <Tooltip
                labelFormatter={(m) => `Month ${m}`}
                formatter={(value: any, name: any) => [formatINR(Number(value)), String(name)]}
              />
              <Legend />
              <Line type="monotone" dataKey="onPremise" name="On-premise (cumulative)" stroke="#dc2626" strokeWidth={3} dot={false} />
              <Line
                type="monotone"
                dataKey={breakEvenKey}
                name={`${cheapestCloud?.option ?? "Cloud"} (cumulative)`}
                stroke="#2563eb"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Cloud option</th>
                <th className="num">Monthly total</th>
                <th>On-premise becomes cheaper in</th>
              </tr>
            </thead>
            <tbody>
              {breakEven.points.map((p) => (
                <tr key={p.option}>
                  <td>{p.option}</td>
                  <td className="num">{formatINR(p.monthlyTotal)}</td>
                  <td>
                    {p.breakEvenMonth ? (
                      <strong>Month {p.breakEvenMonth}</strong>
                    ) : (
                      <span className="muted">Not within {breakEven.months} months</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Save this scenario</h2>
        <p className="muted small">
          Saved scenarios go to the cloud database and get their own shareable link. Open{" "}
          <Link href="/scenarios" className="link">Saved scenarios</Link> to compare any two side by side.
        </p>

        {!scenarioId && !savedId && (
          <div className="save-row">
            <input
              type="text"
              placeholder="Scenario name, e.g. College ERP 800 users"
              value={saveName}
              maxLength={80}
              onChange={(e) => setSaveName(e.target.value)}
            />
            <button type="button" className="btn btn-primary" onClick={saveScenario} disabled={saving}>
              {saving ? "Saving..." : "Save scenario"}
            </button>
          </div>
        )}
        {saveError && <p className="notice notice-error">{saveError}</p>}
        {savedId && (
          <div className="share-box">
            <span className="small">
              <strong>Shareable link:</strong>{" "}
              <a className="link" href={`/scenario/${savedId}`}>
                /scenario/{savedId}
              </a>
            </span>
            <button type="button" className="btn btn-secondary" onClick={copyLink}>
              {copied ? "Copied!" : "Copy full link"}
            </button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Assumptions</h2>
        <ul className="reason-list">
          {result.assumptions.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
