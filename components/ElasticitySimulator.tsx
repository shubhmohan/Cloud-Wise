"use client";

import { Activity, AlertTriangle, CheckCircle2, Gauge, Layers, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ElasticityResult } from "@/lib/calculator";
import { IAAS_VMS, SYSTEM, type VmSizeKey } from "@/lib/config";
import { formatINR, formatNumber } from "@/lib/format";

interface ElasticitySimulatorProps {
  elasticity: ElasticityResult;
  vmSize: VmSizeKey;
}

interface SimRow {
  hour: number;
  label: string;
  rps: number;
  required: number;
  available: number;
  fixed: number;
  breach: boolean;
  utilizationPct: number;
  scalingDelta: number;
  scalingLabel: string;
}

function ElasticityTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: SimRow }>;
  label?: string;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;

  return (
    <div className="rounded-xl border border-[#B79A6C]/50 bg-[#20232A] px-3.5 py-3 text-xs text-[#F9F7F2] shadow-xl">
      <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-1.5">
        <span className="font-mono font-semibold text-[#B79A6C]">Hour {label}</span>
        {row.breach ? (
          <span className="rounded-full bg-[#71344F] px-2 py-0.5 font-mono text-[10px] uppercase text-white">
            SLA Breach
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase text-[#91AABD]">{row.scalingLabel}</span>
        )}
      </div>
      <dl className="mt-2 space-y-1">
        <div className="flex justify-between gap-4">
          <dt className="text-[#D9E1E4]">Traffic</dt>
          <dd className="tabular-nums-mono font-medium">{formatNumber(row.rps)} req/s</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#D9E1E4]">Required instances</dt>
          <dd className="tabular-nums-mono font-medium">{row.required}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#D9E1E4]">Serving (1h delay)</dt>
          <dd className="tabular-nums-mono font-medium">{row.available}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#D9E1E4]">Capacity utilization</dt>
          <dd className="tabular-nums-mono font-medium text-[#B79A6C]">{row.utilizationPct}%</dd>
        </div>
      </dl>
    </div>
  );
}

export default function ElasticitySimulator({ elasticity, vmSize }: ElasticitySimulatorProps) {
  const [mounted, setMounted] = useState(false);
  const [chartTab, setChartTab] = useState<"instances" | "utilization">("instances");
  const [selectedHour, setSelectedHour] = useState<number>(() => {
    const firstBreach = elasticity.breachHours[0];
    if (firstBreach !== undefined) return firstBreach;
    const peakHour = elasticity.hourly.reduce(
      (best, cur) => (cur.rps > best.rps ? cur : best),
      elasticity.hourly[0]
    );
    return peakHour?.hour ?? 11;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const vm = IAAS_VMS[vmSize];

  const simRows: SimRow[] = useMemo(() => {
    return elasticity.hourly.map((h, idx) => {
      const prev = idx > 0 ? elasticity.hourly[idx - 1] : h;
      const scalingDelta = idx === 0 ? 0 : h.required - prev.required;
      const rawCapacity = h.available * vm.capacityRps;
      const utilizationPct =
        rawCapacity > 0 ? Math.round((h.rps / rawCapacity) * 1000) / 10 : 0;

      let scalingLabel = "Steady";
      if (h.breach) {
        scalingLabel = `+${h.required - h.available} scale-up pending`;
      } else if (scalingDelta > 0) {
        scalingLabel = `+${scalingDelta} scaling queued`;
      } else if (scalingDelta < 0) {
        scalingLabel = `${scalingDelta} scaled down`;
      }

      return {
        hour: h.hour,
        label: `${String(h.hour).padStart(2, "0")}:00`,
        rps: h.rps,
        required: h.required,
        available: h.available,
        fixed: elasticity.peakInstances,
        breach: h.breach,
        utilizationPct,
        scalingDelta,
        scalingLabel,
      };
    });
  }, [elasticity, vm.capacityRps]);

  const avgUtilizationPct = useMemo(() => {
    if (simRows.length === 0) return 0;
    const sum = simRows.reduce((acc, r) => acc + r.utilizationPct, 0);
    return Math.round((sum / simRows.length) * 10) / 10;
  }, [simRows]);

  const activeRow = simRows[selectedHour] ?? simRows[0];

  return (
    <section aria-labelledby="elasticity-heading" className="marble-card rounded-3xl p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B79A6C]/25 pb-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
            24-Hour Scaling Simulator · {vm.label}
          </span>
          <h2 id="elasticity-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
            Elasticity, Utilization &amp; SLA Lag Analysis
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#4E5861]">
            Simulates hourly instance scaling at {SYSTEM.targetUtilisation * 100}% target
            utilization with a {SYSTEM.scaleUpDelayHours}-hour spin-up lag. Click any hour to inspect
            real-time capacity dynamics.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Simulator chart perspective"
          className="inline-flex rounded-full border border-[#B79A6C]/40 bg-[#F4F0E8] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === "instances"}
            onClick={() => setChartTab("instances")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              chartTab === "instances"
                ? "bg-[#71344F] text-[#F9F7F2]"
                : "text-[#4E5861] hover:text-[#20232A]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Instance Count</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === "utilization"}
            onClick={() => setChartTab("utilization")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              chartTab === "utilization"
                ? "bg-[#71344F] text-[#F9F7F2]"
                : "text-[#4E5861] hover:text-[#20232A]"
            }`}
          >
            <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Traffic &amp; Utilization</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
            Peak Traffic
          </span>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[#20232A]">
            {formatNumber(elasticity.peakRps)} <span className="text-xs font-normal">req/s</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
            Peak Instances
          </span>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[#20232A]">
            {elasticity.peakInstances} <span className="text-xs font-normal">VMs</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
            Avg Utilization
          </span>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[#354D5C]">
            {avgUtilizationPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
            Over-Prov. Waste
          </span>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[#20232A]">
            {elasticity.overProvisioningWastePct}%
          </p>
        </div>
        <div className="rounded-2xl border border-[#71344F]/35 bg-[#71344F]/[0.06] p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71344F]">
            Scaling Savings
          </span>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[#71344F]">
            {formatINR(elasticity.moneySavedByScaling)}
          </p>
        </div>
        <div
          className={`rounded-2xl border p-3.5 ${
            elasticity.breachCount > 0
              ? "border-[#71344F]/45 bg-[#71344F]/10"
              : "border-[#354D5C]/20 bg-[#F9F7F2]"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
            SLA Breach Hours
          </span>
          <p
            className={`tabular-nums-mono mt-1 text-lg font-semibold ${
              elasticity.breachCount > 0 ? "text-[#71344F]" : "text-[#354D5C]"
            }`}
          >
            {elasticity.breachCount} <span className="text-xs font-normal">/ 24h</span>
          </p>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="mt-6 rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/90 p-4 sm:p-5">
        <div className="h-[320px] w-full">
          {mounted ? (
            chartTab === "instances" ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={simRows}
                  margin={{ top: 18, right: 12, left: -8, bottom: 5 }}
                  onClick={(state) => {
                    const idx = Number(state?.activeTooltipIndex);
                    if (Number.isInteger(idx) && idx >= 0 && idx < 24) {
                      setSelectedHour(idx);
                    }
                  }}
                >
                  <CartesianGrid stroke="#D9E1E4" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#4E5861", fontSize: 11 }}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, (dataMax: number) => Math.max(3, Math.ceil(dataMax * 1.15))]}
                    padding={{ top: 10 }}
                    tick={{ fill: "#4E5861", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                  />
                  <Tooltip content={<ElasticityTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Bar dataKey="required" name="Required Instances" radius={[5, 5, 0, 0]}>
                    {simRows.map((entry) => (
                      <Cell
                        key={entry.hour}
                        fill={
                          entry.breach
                            ? "#71344F"
                            : entry.hour === selectedHour
                              ? "#354D5C"
                              : "#91AABD"
                        }
                      />
                    ))}
                  </Bar>
                  <Line
                    type="stepAfter"
                    dataKey="available"
                    name={`Serving Instances (${SYSTEM.scaleUpDelayHours}h lag)`}
                    stroke="#20232A"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="fixed"
                    name="Fixed Peak Provisioning"
                    stroke="#B79A6C"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={simRows}
                  margin={{ top: 18, right: 12, left: -4, bottom: 5 }}
                  onClick={(state) => {
                    const idx = Number(state?.activeTooltipIndex);
                    if (Number.isInteger(idx) && idx >= 0 && idx < 24) {
                      setSelectedHour(idx);
                    }
                  }}
                >
                  <CartesianGrid stroke="#D9E1E4" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#4E5861", fontSize: 11 }}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    yAxisId="rps"
                    domain={[0, (dataMax: number) => Math.max(100, Math.ceil((dataMax * 1.18) / 50) * 50)]}
                    padding={{ top: 10 }}
                    tick={{ fill: "#4E5861", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <YAxis
                    yAxisId="pct"
                    orientation="right"
                    domain={[0, (dataMax: number) => Math.max(100, Math.ceil((dataMax * 1.18) / 10) * 10)]}
                    padding={{ top: 10 }}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: "#71344F", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={44}
                  />
                  <Tooltip content={<ElasticityTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <ReferenceLine
                    yAxisId="pct"
                    y={SYSTEM.targetUtilisation * 100}
                    stroke="#B79A6C"
                    strokeDasharray="4 4"
                    label={{
                      value: `${SYSTEM.targetUtilisation * 100}% target`,
                      position: "insideTopRight",
                      fill: "#7A5F34",
                      fontSize: 11,
                    }}
                  />
                  <Area
                    yAxisId="rps"
                    type="monotone"
                    dataKey="rps"
                    name="Hourly Traffic (req/s)"
                    fill="#D9E1E4"
                    stroke="#354D5C"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="pct"
                    type="monotone"
                    dataKey="utilizationPct"
                    name="Capacity Utilization %"
                    stroke="#71344F"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl bg-[#F4F0E8]/60 font-mono text-xs text-[#4E5861]">
              Preparing 24-hour simulator...
            </div>
          )}
        </div>

        {/* Hour Selector Pill Bar + Telemetry Inspector */}
        <div className="mt-4 border-t border-[#E7E0D5] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#4E5861]">
              Inspect Hourly Slice
            </span>
            <span className="font-mono text-[11px] text-[#7A5F34]">
              Plum cells denote SLA breach hours
            </span>
          </div>
          <div className="mt-2 grid grid-cols-8 gap-1 sm:grid-cols-12 lg:grid-cols-24">
            {simRows.map((row) => {
              const active = row.hour === selectedHour;
              return (
                <button
                  key={row.hour}
                  type="button"
                  onClick={() => setSelectedHour(row.hour)}
                  aria-label={`Inspect hour ${row.label}`}
                  aria-pressed={active}
                  className={`rounded-md py-1.5 font-mono text-[10px] font-medium transition-colors ${
                    active
                      ? "bg-[#20232A] text-[#F9F7F2]"
                      : row.breach
                        ? "bg-[#71344F]/20 text-[#71344F] hover:bg-[#71344F]/30"
                        : "bg-[#E7E0D5]/70 text-[#4E5861] hover:bg-[#D9E1E4]"
                  }`}
                >
                  {String(row.hour).padStart(2, "0")}
                </button>
              );
            })}
          </div>

          {activeRow && (
            <div className="mt-3 grid gap-3 rounded-xl border border-[#B79A6C]/35 bg-[#F4F0E8]/90 p-3.5 sm:grid-cols-5">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                  Hour Slice
                </span>
                <p className="tabular-nums-mono mt-0.5 text-base font-semibold text-[#20232A]">
                  {activeRow.label}
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                  Hourly Traffic
                </span>
                <p className="tabular-nums-mono mt-0.5 text-base font-semibold text-[#20232A]">
                  {formatNumber(activeRow.rps)} req/s
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                  Instances (Avail / Req)
                </span>
                <p className="tabular-nums-mono mt-0.5 text-base font-semibold text-[#20232A]">
                  {activeRow.available} / {activeRow.required}
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                  Capacity Utilization
                </span>
                <p className="tabular-nums-mono mt-0.5 text-base font-semibold text-[#354D5C]">
                  {activeRow.utilizationPct}%
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                  Scaling Activity
                </span>
                <p
                  className={`mt-0.5 flex items-center gap-1.5 text-xs font-semibold ${
                    activeRow.breach ? "text-[#71344F]" : "text-[#20232A]"
                  }`}
                >
                  <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{activeRow.scalingLabel}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SLA Breach Report */}
      <div className="mt-5">
        {elasticity.breachCount === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[#354D5C]/25 bg-[#F9F7F2] px-4 py-3 text-sm text-[#354D5C]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#354D5C]" aria-hidden="true" />
            <span>
              <strong>Zero SLA Breach Hours.</strong> Available instances meet or exceed demand at
              all 24 hours despite the {SYSTEM.scaleUpDelayHours}-hour scale-up delay.
            </span>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#71344F]/35 bg-[#71344F]/[0.06] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#71344F]">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                SLA Breach Hours from {SYSTEM.scaleUpDelayHours}-Hour Scale-Up Lag ({elasticity.breachCount}{" "}
                detected)
              </span>
            </div>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {elasticity.hourly
                .filter((h) => h.breach)
                .map((h) => (
                  <li
                    key={h.hour}
                    className="flex items-start gap-2 rounded-xl border border-[#71344F]/20 bg-[#F9F7F2]/90 px-3 py-2 text-xs text-[#20232A]"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#71344F]" aria-hidden="true" />
                    <span>
                      <strong className="font-mono">{String(h.hour).padStart(2, "0")}:00</strong> —{" "}
                      {formatNumber(h.rps)} req/s demands <strong>{h.required}</strong> instance(s),
                      while only <strong>{h.available}</strong> serve until the next hour.
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
