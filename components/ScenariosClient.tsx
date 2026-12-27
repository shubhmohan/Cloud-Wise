"use client";

import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckSquare,
  Download,
  GitCompareArrows,
  Search,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { estimate, totalFor, type EstimateResult } from "@/lib/calculator";
import { formatINR, formatNumber } from "@/lib/format";
import { downloadReportPdf } from "@/lib/pdf";
import type { ScenarioRecord } from "@/lib/store";
import { CloudWiseMark, TempleDivider } from "./CelestialElements";

interface LoadedScenario extends ScenarioRecord {
  result: EstimateResult;
}

function formatScenarioDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function compactINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${value}`;
}

export default function ScenariosClient() {
  const [scenarios, setScenarios] = useState<LoadedScenario[]>([]);
  const [storage, setStorage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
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
        setError("Could not reach the server. Please try again.");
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scenarios;
    return scenarios.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.result.recommendation.serviceModel.toLowerCase().includes(q) ||
        s.result.recommendation.deploymentModel.toLowerCase().includes(q)
    );
  }, [scenarios, query]);

  const pair = useMemo(
    () =>
      selected
        .map((id) => scenarios.find((s) => s.id === id))
        .filter((s): s is LoadedScenario => Boolean(s)),
    [selected, scenarios]
  );

  const compareChartData = useMemo(() => {
    if (pair.length !== 2) return [];
    const labels = ["On-demand IaaS", "Reserved IaaS", "PaaS", "SaaS", "On-premise"];
    return labels.map((option) => ({
      option: option.replace("On-demand IaaS", "On-demand").replace("Reserved IaaS", "Reserved"),
      first: totalFor(pair[0].result.costs.options, option),
      second: totalFor(pair[1].result.costs.options, option),
    }));
  }, [pair]);

  const handleExport = async (s: LoadedScenario) => {
    setExportingId(s.id);
    try {
      await downloadReportPdf(s.result, s.name);
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="marble-card rounded-[2rem] p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71344F]">
              Persistent Scenario Vault
            </span>
            <h1 className="font-editorial mt-2 text-5xl font-medium text-[#20232A] sm:text-6xl">
              Saved <em className="font-normal italic text-[#354D5C]">Scenarios</em>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4E5861] sm:text-base">
              Revisit stored cloud architectures, export executive PDF briefs, or select any two
              scenarios to compare monthly costs and elasticity behavior side by side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {storage && (
              <span className="rounded-full border border-[#B79A6C]/45 bg-[#F9F7F2] px-3.5 py-1.5 font-mono text-[11px] text-[#4E5861]">
                Store:{" "}
                <strong className="text-[#20232A]">
                  {storage === "postgres" ? "Postgres Cloud" : "Local File (.data)"}
                </strong>
              </span>
            )}
            <Link
              href="/#advisor-workspace"
              className="inline-flex items-center gap-2 rounded-full bg-[#71344F] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
            >
              <span>New Estimate</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Search & Compare Status Bar */}
        {scenarios.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#B79A6C]/25 pt-5">
            <div className="relative flex-1 sm:max-w-sm">
              <label htmlFor="scenario-search" className="visually-hidden">
                Filter saved scenarios
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E5861]"
                aria-hidden="true"
              />
              <input
                id="scenario-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name or model (IaaS, PaaS, Hybrid)..."
                className="w-full rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] py-2 pl-10 pr-4 text-sm text-[#20232A] placeholder:text-[#66727B]"
              />
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-[#4E5861]">
              <GitCompareArrows className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
              <span>
                Selected for comparison:{" "}
                <strong className="text-[#20232A]">{selected.length} / 2</strong>
              </span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="inline-flex items-center gap-1 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-2.5 py-1 text-[11px] text-[#4E5861] hover:border-[#71344F] hover:text-[#71344F]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Loading Skeletons */}
      {loading && (
        <div role="status" aria-label="Loading saved scenarios" className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="marble-card animate-pulse rounded-3xl p-6">
              <div className="h-4 w-24 rounded bg-[#E7E0D5]" />
              <div className="mt-3 h-7 w-48 rounded bg-[#E7E0D5]" />
              <div className="mt-5 h-16 rounded-xl bg-[#F4F0E8]" />
              <div className="mt-4 h-9 rounded-full bg-[#E7E0D5]" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-8 flex items-start gap-3 rounded-2xl border border-[#71344F]/45 bg-[#71344F]/10 p-5 text-sm text-[#54243B]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#71344F]" aria-hidden="true" />
          <div>
            <strong className="font-semibold">Unable to load scenarios:</strong> {error}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && scenarios.length === 0 && (
        <div className="marble-card mt-8 flex flex-col items-center rounded-3xl px-6 py-16 text-center">
          <CloudWiseMark className="h-14 w-14 opacity-85" />
          <h2 className="font-editorial mt-5 text-3xl font-medium text-[#20232A]">
            The Observatory Archive Is Empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#4E5861]">
            Run an estimation in the Cloud Advisor and save it to create your first persistent
            scenario with a shareable link.
          </p>
          <Link
            href="/#advisor-workspace"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#71344F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create First Estimate</span>
          </Link>
        </div>
      )}

      {/* Scenarios Directory Grid */}
      {!loading && !error && scenarios.length > 0 && (
        <div className="mt-8">
          {filtered.length === 0 ? (
            <div className="marble-card rounded-3xl p-10 text-center text-sm text-[#4E5861]">
              No saved scenarios match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s) => {
                const isSelected = selected.includes(s.id);
                const cheapestTotal = totalFor(s.result.costs.options, s.result.costs.cheapest);
                const peak = Math.max(...s.workload.traffic);
                return (
                  <motion.article
                    key={s.id}
                    layout
                    className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
                      isSelected
                        ? "border-[#71344F] bg-[#F9F7F2] shadow-[0_18px_40px_-24px_rgba(113,52,79,0.45)] ring-1 ring-[#71344F]/30"
                        : "marble-card hover:border-[#B79A6C]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5F34]">
                          <Bookmark className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
                          <span>{s.result.recommendation.serviceModel}</span>
                          <span>·</span>
                          <span className="capitalize">{s.result.recommendation.deploymentModel}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => toggle(s.id)}
                          aria-pressed={isSelected}
                          aria-label={`Select ${s.name} for comparison`}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                            isSelected
                              ? "border-[#71344F] bg-[#71344F] text-[#F9F7F2]"
                              : "border-[#354D5C]/25 bg-[#F9F7F2] text-[#4E5861] hover:border-[#71344F] hover:text-[#71344F]"
                          }`}
                        >
                          {isSelected ? (
                            <CheckSquare className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Square className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>Compare</span>
                        </button>
                      </div>

                      <h2 className="font-editorial mt-3 text-2xl font-semibold text-[#20232A]">
                        <Link
                          href={`/scenario/${s.id}`}
                          className="transition-colors hover:text-[#71344F]"
                        >
                          {s.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 font-mono text-[11px] text-[#4E5861]">
                        {formatScenarioDate(s.createdAt)}
                      </p>

                      <dl className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#E7E0D5] bg-[#F4F0E8]/75 p-3 text-xs">
                        <div>
                          <dt className="text-[#4E5861]">Cheapest Option</dt>
                          <dd className="font-semibold text-[#20232A]">{s.result.costs.cheapest}</dd>
                        </div>
                        <div>
                          <dt className="text-[#4E5861]">Monthly Cost</dt>
                          <dd className="tabular-nums-mono font-semibold text-[#71344F]">
                            {formatINR(cheapestTotal)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#4E5861]">Users</dt>
                          <dd className="tabular-nums-mono font-medium text-[#20232A]">
                            {formatNumber(s.workload.users)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#4E5861]">Peak Load</dt>
                          <dd className="tabular-nums-mono font-medium text-[#20232A]">
                            {formatNumber(peak)} req/s
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E7E0D5] pt-4">
                      <button
                        type="button"
                        onClick={() => handleExport(s)}
                        disabled={exportingId === s.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-3.5 py-2 text-xs font-semibold text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F] disabled:opacity-60"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{exportingId === s.id ? "PDF..." : "Export PDF"}</span>
                      </button>

                      <Link
                        href={`/scenario/${s.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#354D5C] px-4 py-2 text-xs font-semibold text-[#F9F7F2] transition-colors hover:bg-[#20232A]"
                      >
                        <span>Open Details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Side-by-Side Comparison Matrix */}
      {pair.length === 2 && (
        <section
          aria-labelledby="side-by-side-heading"
          className="mt-12"
        >
          <TempleDivider label="Side-by-Side Comparison" className="mb-8" />

          <div className="plum-elevation rounded-3xl p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#71344F]/20 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71344F]">
                  Comparative Matrix
                </span>
                <h2 id="side-by-side-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
                  {pair[0].name} <em className="font-normal italic text-[#4E5861]">vs</em>{" "}
                  {pair[1].name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-4 py-2 text-xs font-semibold text-[#20232A] hover:border-[#71344F] hover:text-[#71344F]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Comparison</span>
              </button>
            </div>

            {/* Visual Cost Comparison Bar Chart */}
            <div className="mt-6 rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/90 p-4">
              <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#4E5861]">
                Monthly Cost Overlay (₹ / Month)
              </h3>
              <div className="h-[260px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareChartData} margin={{ top: 18, right: 12, left: 0, bottom: 5 }}>
                      <CartesianGrid stroke="#D9E1E4" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="option" tick={{ fill: "#4E5861", fontSize: 12 }} tickLine={false} />
                      <YAxis
                        domain={[0, (dataMax: number) => Math.max(1000, Math.ceil((dataMax * 1.15) / 1000) * 1000)]}
                        padding={{ top: 10 }}
                        tickFormatter={(v) => compactINR(Number(v))}
                        tick={{ fill: "#4E5861", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={65}
                      />
                      <Tooltip
                        formatter={(value: unknown) => formatINR(Number(value))}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar dataKey="first" name={pair[0].name} fill="#71344F" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="second" name={pair[1].name} fill="#354D5C" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center font-mono text-xs text-[#4E5861]">
                    Preparing comparison chart...
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Metric Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="visually-hidden">
                  Detailed metric comparison between {pair[0].name} and {pair[1].name}
                </caption>
                <thead>
                  <tr className="border-b border-[#B79A6C]/35 font-mono text-[11px] uppercase tracking-[0.14em] text-[#4E5861]">
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Dimension
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium text-[#71344F]">
                      {pair[0].name}
                    </th>
                    <th scope="col" className="py-3 pl-3 font-medium text-[#354D5C]">
                      {pair[1].name}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E0D5]">
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">Users</th>
                    <td className="tabular-nums-mono px-3 py-3">{formatNumber(pair[0].workload.users)}</td>
                    <td className="tabular-nums-mono py-3 pl-3">{formatNumber(pair[1].workload.users)}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">Peak traffic</th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {formatNumber(Math.max(...pair[0].workload.traffic))} req/s
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {formatNumber(Math.max(...pair[1].workload.traffic))} req/s
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      Storage / Data Out
                    </th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {pair[0].workload.storageGb} GB / {pair[0].workload.dataOutGb} GB
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {pair[1].workload.storageGb} GB / {pair[1].workload.dataOutGb} GB
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">Recommendation</th>
                    <td className="px-3 py-3 capitalize">
                      {pair[0].result.recommendation.serviceModel} ·{" "}
                      {pair[0].result.recommendation.deploymentModel}
                    </td>
                    <td className="py-3 pl-3 capitalize">
                      {pair[1].result.recommendation.serviceModel} ·{" "}
                      {pair[1].result.recommendation.deploymentModel}
                    </td>
                  </tr>
                  {["On-demand IaaS", "Reserved IaaS", "PaaS", "SaaS", "On-premise"].map((option) => {
                    const a = totalFor(pair[0].result.costs.options, option);
                    const b = totalFor(pair[1].result.costs.options, option);
                    return (
                      <tr key={option}>
                        <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                          {option} / mo
                        </th>
                        <td
                          className={`tabular-nums-mono px-3 py-3 ${
                            a <= b ? "bg-[#71344F]/[0.08] font-semibold text-[#71344F]" : "text-[#4E5861]"
                          }`}
                        >
                          {formatINR(a)}
                        </td>
                        <td
                          className={`tabular-nums-mono py-3 pl-3 ${
                            b <= a ? "bg-[#71344F]/[0.08] font-semibold text-[#71344F]" : "text-[#4E5861]"
                          }`}
                        >
                          {formatINR(b)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      Mixed Plan / mo
                    </th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {formatINR(pair[0].result.mixedPlan.totalMonthly)}
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {formatINR(pair[1].result.mixedPlan.totalMonthly)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      Over-provisioning waste
                    </th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {pair[0].result.elasticity.overProvisioningWastePct}%
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {pair[1].result.elasticity.overProvisioningWastePct}%
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      Scaling savings / mo
                    </th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {formatINR(pair[0].result.elasticity.moneySavedByScaling)}
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {formatINR(pair[1].result.elasticity.moneySavedByScaling)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      SLA breach hours
                    </th>
                    <td className="tabular-nums-mono px-3 py-3">
                      {pair[0].result.elasticity.breachCount}
                    </td>
                    <td className="tabular-nums-mono py-3 pl-3">
                      {pair[1].result.elasticity.breachCount}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3 pr-4 font-medium text-[#20232A]">
                      Cheapest Option
                    </th>
                    <td className="px-3 py-3 font-semibold text-[#20232A]">
                      {pair[0].result.costs.cheapest} (
                      {formatINR(
                        totalFor(pair[0].result.costs.options, pair[0].result.costs.cheapest)
                      )}
                      )
                    </td>
                    <td className="py-3 pl-3 font-semibold text-[#20232A]">
                      {pair[1].result.costs.cheapest} (
                      {formatINR(
                        totalFor(pair[1].result.costs.options, pair[1].result.costs.cheapest)
                      )}
                      )
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 font-mono text-[11px] text-[#4E5861]">
              The lower monthly cost in each row is accented in Divine Plum.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
