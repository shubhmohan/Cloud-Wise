"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { estimate, totalFor, type EstimateResult } from "@/lib/calculator";
import { formatINR, formatNumber } from "@/lib/format";
import type { ScenarioRecord } from "@/lib/store";

interface LoadedScenario extends ScenarioRecord {
  result: EstimateResult;
}

export default function ScenariosClient() {
  const [scenarios, setScenarios] = useState<LoadedScenario[]>([]);
  const [storage, setStorage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/scenarios");
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Could not load saved scenarios.");
          return;
        }
        const list = (data.scenarios as ScenarioRecord[]).map((s) => ({
          ...s,
          result: estimate(s.workload),
        }));
        setScenarios(list);
        setStorage(data.storage ?? "");
      } catch {
        setError("Could not reach the server. Try again.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length < 2) return [...prev, id];
      return [prev[1], id];
    });
  };

  const pair = useMemo(
    () =>
      selected
        .map((id) => scenarios.find((s) => s.id === id))
        .filter((s): s is LoadedScenario => Boolean(s)),
    [selected, scenarios]
  );

  return (
    <div className="container">
      <div className="hero hero-small">
        <h1>Saved scenarios</h1>
        <p>
          Open any saved scenario, or tick two scenarios to compare them side by side.
          {storage === "local-file" && " (Local development mode: set DATABASE_URL for cloud storage.)"}
        </p>
      </div>

      {loading && <p className="notice notice-info">Loading saved scenarios...</p>}
      {error && <p className="notice notice-error">{error}</p>}

      {!loading && !error && scenarios.length === 0 && (
        <div className="card empty-state">
          <p>No saved scenarios yet.</p>
          <p className="muted">
            Go to the <Link href="/" className="link">advisor</Link>, calculate a workload, and click{" "}
            <strong>Save scenario</strong>.
          </p>
        </div>
      )}

      {scenarios.length > 0 && (
        <section className="card">
          <h2>All scenarios</h2>
          <p className="muted small">Tick any two scenarios to compare them.</p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Compare</th>
                  <th>Name</th>
                  <th className="num">Users</th>
                  <th className="num">Peak req/s</th>
                  <th>Recommendation</th>
                  <th>Cheapest option</th>
                  <th className="num">Monthly cost</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => {
                  const cheapestTotal = totalFor(s.result.costs.options, s.result.costs.cheapest);
                  return (
                    <tr key={s.id} className={selected.includes(s.id) ? "row-best" : ""}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(s.id)}
                          onChange={() => toggle(s.id)}
                          aria-label={`Select ${s.name} for comparison`}
                        />
                      </td>
                      <td>
                        <Link className="link" href={`/scenario/${s.id}`}>
                          <strong>{s.name}</strong>
                        </Link>
                        <div className="muted small">{new Date(s.createdAt).toLocaleString("en-IN")}</div>
                      </td>
                      <td className="num">{formatNumber(s.workload.users)}</td>
                      <td className="num">{formatNumber(Math.max(...s.workload.traffic))}</td>
                      <td>
                        {s.result.recommendation.serviceModel} ·{" "}
                        <span style={{ textTransform: "capitalize" }}>{s.result.recommendation.deploymentModel}</span>
                      </td>
                      <td>{s.result.costs.cheapest}</td>
                      <td className="num">
                        <strong>{formatINR(cheapestTotal)}</strong>
                      </td>
                      <td>
                        <Link className="btn btn-secondary btn-small" href={`/scenario/${s.id}`}>
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {pair.length === 2 && (
        <section className="card">
          <h2>Side-by-side comparison</h2>
          <div className="table-wrap">
            <table className="table compare-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>{pair[0].name}</th>
                  <th>{pair[1].name}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Users</td>
                  <td>{formatNumber(pair[0].workload.users)}</td>
                  <td>{formatNumber(pair[1].workload.users)}</td>
                </tr>
                <tr>
                  <td>Peak traffic</td>
                  <td>{formatNumber(Math.max(...pair[0].workload.traffic))} req/s</td>
                  <td>{formatNumber(Math.max(...pair[1].workload.traffic))} req/s</td>
                </tr>
                <tr>
                  <td>Storage / data out</td>
                  <td>
                    {pair[0].workload.storageGb} GB / {pair[0].workload.dataOutGb} GB
                  </td>
                  <td>
                    {pair[1].workload.storageGb} GB / {pair[1].workload.dataOutGb} GB
                  </td>
                </tr>
                <tr>
                  <td>Service model</td>
                  <td>{pair[0].result.recommendation.serviceModel}</td>
                  <td>{pair[1].result.recommendation.serviceModel}</td>
                </tr>
                <tr>
                  <td>Deployment model</td>
                  <td style={{ textTransform: "capitalize" }}>{pair[0].result.recommendation.deploymentModel}</td>
                  <td style={{ textTransform: "capitalize" }}>{pair[1].result.recommendation.deploymentModel}</td>
                </tr>
                {["On-demand IaaS", "Reserved IaaS", "PaaS", "SaaS", "On-premise"].map((option) => {
                  const a = totalFor(pair[0].result.costs.options, option);
                  const b = totalFor(pair[1].result.costs.options, option);
                  return (
                    <tr key={option}>
                      <td>{option} total / month</td>
                      <td className={a <= b ? "num-best" : ""}>{formatINR(a)}</td>
                      <td className={b <= a ? "num-best" : ""}>{formatINR(b)}</td>
                    </tr>
                  );
                })}
                <tr>
                  <td>Mixed plan total / month</td>
                  <td>{formatINR(pair[0].result.mixedPlan.totalMonthly)}</td>
                  <td>{formatINR(pair[1].result.mixedPlan.totalMonthly)}</td>
                </tr>
                <tr>
                  <td>Over-provisioning waste</td>
                  <td>{pair[0].result.elasticity.overProvisioningWastePct}%</td>
                  <td>{pair[1].result.elasticity.overProvisioningWastePct}%</td>
                </tr>
                <tr>
                  <td>Money saved by scaling</td>
                  <td>{formatINR(pair[0].result.elasticity.moneySavedByScaling)}</td>
                  <td>{formatINR(pair[1].result.elasticity.moneySavedByScaling)}</td>
                </tr>
                <tr>
                  <td>SLA breach hours</td>
                  <td>{pair[0].result.elasticity.breachCount}</td>
                  <td>{pair[1].result.elasticity.breachCount}</td>
                </tr>
                <tr>
                  <td>Cheapest option</td>
                  <td>
                    <strong>{pair[0].result.costs.cheapest}</strong> ({formatINR(totalFor(pair[0].result.costs.options, pair[0].result.costs.cheapest))})
                  </td>
                  <td>
                    <strong>{pair[1].result.costs.cheapest}</strong> ({formatINR(totalFor(pair[1].result.costs.options, pair[1].result.costs.cheapest))})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="muted small">The lower value in each cost row is highlighted in green.</p>
        </section>
      )}
    </div>
  );
}
