"use client";

import { GitCompareArrows, Layers, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BreakEvenResult, BreakEvenSeriesPoint, CostBreakdown, MixedPlanResult } from "@/lib/calculator";
import { IAAS_VMS, RESERVED_IAAS, SYSTEM } from "@/lib/config";
import { formatINR } from "@/lib/format";

interface BreakEvenSectionProps {
  mixedPlan: MixedPlanResult;
  breakEven: BreakEvenResult;
  options: CostBreakdown[];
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

function BreakEvenTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: number | string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#B79A6C]/50 bg-[#20232A] px-3.5 py-2.5 text-xs text-[#F9F7F2] shadow-xl">
      <p className="font-mono font-semibold text-[#B79A6C]">Month {label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#D9E1E4]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.name}
            </span>
            <span className="tabular-nums-mono font-medium">
              {formatINR(Number(item.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BreakEvenSection({
  mixedPlan,
  breakEven,
  options,
}: BreakEvenSectionProps) {
  const [mounted, setMounted] = useState(false);
  const [showAllCloud, setShowAllCloud] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const vm = IAAS_VMS[mixedPlan.vmSize];

  const cheapestCloud = useMemo(() => {
    const cloud = options.filter((o) => o.option !== "On-premise");
    return cloud.reduce((best, o) => (o.total < best.total ? o : best), cloud[0]);
  }, [options]);

  const breakEvenKey = CLOUD_KEYS[cheapestCloud?.option ?? ""] ?? "onDemandIaaS";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Mixed Plan Card */}
      <section
        aria-labelledby="mixed-plan-heading"
        className="marble-card flex flex-col justify-between rounded-3xl p-5 sm:p-7 lg:col-span-5"
      >
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-[#B79A6C]/25 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
                Hybrid Compute Strategy
              </span>
              <h2 id="mixed-plan-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
                Mixed Plan Optimization
              </h2>
            </div>
            <Layers className="h-5 w-5 text-[#71344F]" aria-hidden="true" />
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#4E5861]">
            Automatically calculates the optimal baseline of reserved{" "}
            <strong className="text-[#20232A]">{vm.label}</strong> instances ({RESERVED_IAAS.discount * 100}%
            off across {SYSTEM.hoursPerMonth}h) paired with on-demand instances for daily spikes.
          </p>

          <div className="mt-5 rounded-2xl border border-[#71344F]/35 bg-[#71344F]/[0.06] p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71344F]">
              Optimal Mixed Plan Total / Month
            </span>
            <p className="tabular-nums-mono mt-1 text-3xl font-semibold text-[#71344F]">
              {formatINR(mixedPlan.totalMonthly)}
            </p>
            <p className="mt-1.5 text-xs text-[#4E5861]">
              Saves <strong className="text-[#20232A]">{formatINR(Math.max(0, mixedPlan.savingVsOnDemand))}</strong>{" "}
              vs pure on-demand ({formatINR(mixedPlan.pureOnDemandMonthly)}) and{" "}
              <strong className="text-[#20232A]">{formatINR(Math.max(0, mixedPlan.savingVsReserved))}</strong>{" "}
              vs pure reserved ({formatINR(mixedPlan.pureReservedMonthly)}).
            </p>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
                Reserved Base
              </dt>
              <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
                {mixedPlan.reservedInstances} VM(s)
              </dd>
            </div>
            <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
                Reserved Cost
              </dt>
              <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
                {formatINR(mixedPlan.reservedMonthly)}
              </dd>
            </div>
            <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
                On-Demand Hours
              </dt>
              <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
                {mixedPlan.onDemandInstanceHours} h/mo
              </dd>
            </div>
            <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
                On-Demand Cost
              </dt>
              <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
                {formatINR(mixedPlan.onDemandMonthly)}
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 border-t border-[#E7E0D5] pt-3 font-mono text-[11px] text-[#4E5861]">
          Note: Mixed plan models compute spend; add storage + transfer for full monthly total.
        </p>
      </section>

      {/* 36-Month Break-Even Analysis */}
      <section
        aria-labelledby="breakeven-heading"
        className="marble-card rounded-3xl p-5 sm:p-7 lg:col-span-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#B79A6C]/25 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
              36-Month Capital Horizon
            </span>
            <h2 id="breakeven-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
              On-Premise Break-Even Analysis
            </h2>
          </div>

          <button
            type="button"
            aria-pressed={showAllCloud}
            onClick={() => setShowAllCloud((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-3.5 py-1.5 text-xs font-semibold text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAllCloud ? "Show Cheapest Only" : "Overlay All 4 Cloud Models"}</span>
          </button>
        </div>

        <p className="mt-3 text-sm text-[#4E5861]">
          On-premise starts with{" "}
          <strong className="text-[#20232A]">{formatINR(breakEven.onPremiseOneTime)}</strong> upfront
          hardware plus{" "}
          <strong className="text-[#20232A]">{formatINR(breakEven.onPremiseMonthlyUpkeep)}/mo</strong>{" "}
          upkeep, storage, and transfer.
        </p>

        <div className="mt-4 h-[250px] w-full rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/90 p-3">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={breakEven.series} margin={{ top: 18, right: 12, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="#D9E1E4" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={(m) => `M${m}`}
                  tick={{ fill: "#4E5861", fontSize: 11 }}
                  tickLine={false}
                  interval={5}
                />
                <YAxis
                  domain={[0, (dataMax: number) => Math.max(1000, Math.ceil((dataMax * 1.1) / 1000) * 1000)]}
                  padding={{ top: 10 }}
                  tickFormatter={(v) => compactINR(Number(v))}
                  tick={{ fill: "#4E5861", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={62}
                />
                <Tooltip content={<BreakEvenTooltip />} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="onPremise"
                  name="On-premise (cumulative)"
                  stroke="#71344F"
                  strokeWidth={3}
                  dot={false}
                />
                {!showAllCloud ? (
                  <Line
                    type="monotone"
                    dataKey={breakEvenKey}
                    name={`${cheapestCloud?.option ?? "Cloud"} (cumulative)`}
                    stroke="#354D5C"
                    strokeWidth={3}
                    dot={false}
                  />
                ) : (
                  <>
                    <Line type="monotone" dataKey="onDemandIaaS" name="On-demand IaaS" stroke="#354D5C" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="reservedIaaS" name="Reserved IaaS" stroke="#91AABD" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="paas" name="PaaS" stroke="#B79A6C" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="saas" name="SaaS" stroke="#20232A" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs text-[#4E5861]">
              Preparing 36-month trajectory...
            </div>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <caption className="visually-hidden">
              On-premise break-even month compared against each cloud model
            </caption>
            <thead>
              <tr className="border-b border-[#B79A6C]/30 font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Cloud Option
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Monthly Total
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-medium">
                  Break-Even Horizon
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E0D5]">
              {breakEven.points.map((p) => (
                <tr key={p.option}>
                  <th scope="row" className="py-2.5 pr-3 font-medium text-[#20232A]">
                    {p.option}
                  </th>
                  <td className="tabular-nums-mono py-2.5 px-3 text-right text-[#4E5861]">
                    {formatINR(p.monthlyTotal)}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    {p.breakEvenMonth ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#71344F]/10 px-2.5 py-0.5 font-mono text-xs font-medium text-[#71344F]">
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                        Month {p.breakEvenMonth}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[#4E5861]">
                        &gt; {breakEven.months} months
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
