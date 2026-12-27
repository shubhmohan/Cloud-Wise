"use client";

import { Award, Info } from "lucide-react";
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
import type { CostBreakdown } from "@/lib/calculator";
import { SYSTEM } from "@/lib/config";
import { formatINR } from "@/lib/format";

interface CostComparisonSectionProps {
  options: CostBreakdown[];
  cheapest: string;
}

function compactINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${value}`;
}

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

function CostChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((sum, item) => sum + Number(item.value ?? 0), 0);

  return (
    <div className="rounded-xl border border-[#B79A6C]/50 bg-[#20232A] px-3.5 py-2.5 text-xs text-[#F9F7F2] shadow-xl">
      <p className="font-editorial text-base font-medium text-[#F9F7F2]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-1.5 text-[#D9E1E4]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="tabular-nums-mono font-medium">
              {formatINR(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-5 border-t border-white/15 pt-1.5 font-semibold text-[#B79A6C]">
        <span>Total / mo</span>
        <span className="tabular-nums-mono">{formatINR(total)}</span>
      </div>
    </div>
  );
}

export default function CostComparisonSection({
  options,
  cheapest,
}: CostComparisonSectionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = useMemo(
    () =>
      options.map((o) => ({
        option: o.option
          .replace("On-demand IaaS", "On-demand")
          .replace("Reserved IaaS", "Reserved"),
        Compute: o.compute,
        Storage: o.storage,
        Transfer: o.transfer,
      })),
    [options]
  );

  return (
    <section aria-labelledby="cost-comparison-heading" className="marble-card rounded-3xl p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B79A6C]/25 pb-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
            Five-Model Ledger
          </span>
          <h2 id="cost-comparison-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
            Monthly Cost Comparison
          </h2>
          <p className="mt-1 text-sm text-[#4E5861]">
            Normalized over {SYSTEM.daysPerMonth} days ({SYSTEM.hoursPerMonth} hours) in Indian Rupees (₹).
            Compute, storage, and outbound transfer are itemized independently.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#B79A6C]/45 bg-[#F9F7F2] px-3.5 py-2 text-xs text-[#4E5861]">
          <Info className="h-4 w-4 shrink-0 text-[#7A5F34]" aria-hidden="true" />
          <span>
            Illustrative <strong className="text-[#20232A]">ABES Cloud</strong> fictional rate card
            — not live AWS, Azure, or GCP pricing.
          </span>
        </div>
      </div>

      {/* Mobile card list (< sm) */}
      <div className="mt-5 grid gap-3 sm:hidden">
        {options.map((o) => {
          const isCheapest = o.option === cheapest;
          return (
            <div
              key={o.option}
              className={`rounded-2xl border p-4 ${
                isCheapest
                  ? "border-[#71344F] bg-[#F9F7F2] ring-1 ring-[#71344F]/25"
                  : "border-[#354D5C]/15 bg-[#F9F7F2]/75"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-[#20232A]">{o.option}</h3>
                  {o.note && <p className="mt-0.5 text-xs text-[#4E5861]">{o.note}</p>}
                </div>
                {isCheapest && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#71344F] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F9F7F2]">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    Cheapest
                  </span>
                )}
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E7E0D5] pt-3 text-xs">
                <div>
                  <dt className="text-[#4E5861]">Compute</dt>
                  <dd className="tabular-nums-mono font-medium text-[#20232A]">{formatINR(o.compute)}</dd>
                </div>
                <div>
                  <dt className="text-[#4E5861]">Storage</dt>
                  <dd className="tabular-nums-mono font-medium text-[#20232A]">{formatINR(o.storage)}</dd>
                </div>
                <div>
                  <dt className="text-[#4E5861]">Data Transfer</dt>
                  <dd className="tabular-nums-mono font-medium text-[#20232A]">{formatINR(o.transfer)}</dd>
                </div>
                <div>
                  <dt className="text-[#4E5861]">Total / Month</dt>
                  <dd
                    className={`tabular-nums-mono text-sm font-semibold ${
                      isCheapest ? "text-[#71344F]" : "text-[#20232A]"
                    }`}
                  >
                    {formatINR(o.total)}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>

      {/* Desktop/Tablet ledger table (>= sm) */}
      <div className="mt-6 hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="visually-hidden">
            Monthly cost breakdown across On-demand IaaS, Reserved IaaS, PaaS, SaaS, and On-premise options
          </caption>
          <thead>
            <tr className="border-b border-[#B79A6C]/35 font-mono text-[11px] uppercase tracking-[0.14em] text-[#4E5861]">
              <th scope="col" className="py-3 pr-4 font-medium">
                Cloud / Deployment Option
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Compute
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Storage
              </th>
              <th scope="col" className="px-3 py-3 text-right font-medium">
                Transfer
              </th>
              <th scope="col" className="py-3 pl-4 text-right font-medium">
                Total / Month
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E0D5]">
            {options.map((o) => {
              const isCheapest = o.option === cheapest;
              return (
                <tr
                  key={o.option}
                  className={
                    isCheapest
                      ? "bg-[#71344F]/[0.06]"
                      : "transition-colors hover:bg-[#F9F7F2]/80"
                  }
                >
                  <th scope="row" className="py-3.5 pr-4 font-normal">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-editorial text-xl font-semibold text-[#20232A]">
                        {o.option}
                      </span>
                      {isCheapest && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#71344F] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F9F7F2]">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          Cheapest
                        </span>
                      )}
                    </div>
                    {o.note && <p className="mt-0.5 text-xs text-[#4E5861]">{o.note}</p>}
                  </th>
                  <td className="tabular-nums-mono whitespace-nowrap px-3 py-3.5 text-right text-[#20232A]">
                    {formatINR(o.compute)}
                  </td>
                  <td className="tabular-nums-mono whitespace-nowrap px-3 py-3.5 text-right text-[#4E5861]">
                    {formatINR(o.storage)}
                  </td>
                  <td className="tabular-nums-mono whitespace-nowrap px-3 py-3.5 text-right text-[#4E5861]">
                    {formatINR(o.transfer)}
                  </td>
                  <td
                    className={`tabular-nums-mono whitespace-nowrap py-3.5 pl-4 text-right text-base font-semibold ${
                      isCheapest ? "text-[#71344F]" : "text-[#20232A]"
                    }`}
                  >
                    {formatINR(o.total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Stacked Cost Visualization */}
      <div className="mt-7 rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#4E5861]">
            Stacked Cost Architecture (₹ / Month)
          </h3>
          <span className="font-mono text-[11px] text-[#7A5F34]">
            Compute · Storage · Outbound Egress
          </span>
        </div>
        <div className="h-[300px] w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 18, right: 12, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="#D9E1E4" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="option"
                  tick={{ fill: "#4E5861", fontSize: 12 }}
                  axisLine={{ stroke: "#D9E1E4" }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  domain={[0, (dataMax: number) => Math.max(1000, Math.ceil((dataMax * 1.12) / 1000) * 1000)]}
                  padding={{ top: 10 }}
                  tickFormatter={(v) => compactINR(Number(v))}
                  tick={{ fill: "#4E5861", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip content={<CostChartTooltip />} cursor={{ fill: "rgba(145, 170, 189, 0.14)" }} />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar dataKey="Compute" stackId="cost" fill="#354D5C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Storage" stackId="cost" fill="#B79A6C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Transfer" stackId="cost" fill="#91AABD" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl bg-[#F4F0E8]/60 font-mono text-xs text-[#4E5861]">
              Preparing cost visualization...
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
