"use client";

import { Activity, Grid3X3, RotateCcw, SlidersHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { SYSTEM } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import InfoToggletip from "./InfoToggletip";

interface TrafficCurveEditorProps {
  traffic: number[];
  onChange: (nextTraffic: number[]) => void;
  onResetTemplate?: () => void;
}

export default function TrafficCurveEditor({
  traffic,
  onChange,
  onResetTemplate,
}: TrafficCurveEditorProps) {
  const [viewMode, setViewMode] = useState<"curve" | "matrix">("curve");
  const [selectedHour, setSelectedHour] = useState<number>(11);
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    const peak = Math.max(...traffic, 0);
    const min = Math.min(...traffic, 0);
    const avg = Math.round(traffic.reduce((sum, v) => sum + v, 0) / traffic.length);
    const scaleMax = Math.max(100, Math.ceil((peak * 1.15) / 50) * 50);
    return { peak, min, avg, scaleMax };
  }, [traffic]);

  const setHourValue = (hour: number, value: number) => {
    const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
    const next = [...traffic];
    next[hour] = safe;
    onChange(next);
  };

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const hour = Math.min(23, Math.max(0, Math.floor((relX / rect.width) * 24)));
    const relY = Math.max(0, Math.min(rect.height, rect.bottom - clientY));
    const ratio = relY / rect.height;
    const rawValue = Math.round((ratio * stats.scaleMax) / 5) * 5;
    setSelectedHour(hour);
    setHourValue(hour, Math.max(0, rawValue));
  };

  const scaleCurve = (factor: number) => {
    onChange(traffic.map((v) => Math.max(0, Math.round(v * factor))));
  };

  const flattenCurve = () => {
    const baseline = Math.max(10, stats.avg);
    onChange(traffic.map(() => baseline));
  };

  const selectedValue = traffic[selectedHour] ?? 0;

  return (
    <div className="rounded-2xl border border-[#B79A6C]/35 bg-[#F9F7F2]/90 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E0D5] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-editorial text-2xl font-medium text-[#20232A]">
              24-Hour Traffic Distribution
            </h3>
            <InfoToggletip
              label="Explain 24-hour traffic curve"
              title="Traffic Pattern"
            >
              Each bar represents requests per second (req/s) for one hour of the day (00:00–23:00).
              This 24-hour curve repeats across all {SYSTEM.daysPerMonth} days in the monthly cost
              and elasticity calculation.
            </InfoToggletip>
          </div>
          <p className="mt-1 text-xs text-[#4E5861]">
            Drag across the celestial columns or click any hour to sculpt load. Switch to the numeric
            matrix for exact entry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Traffic curve editor mode"
            className="inline-flex rounded-full border border-[#B79A6C]/40 bg-[#F4F0E8] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "curve"}
              onClick={() => setViewMode("curve")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "curve"
                  ? "bg-[#71344F] text-[#F9F7F2] shadow-sm"
                  : "text-[#4E5861] hover:text-[#20232A]"
              }`}
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Curve</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "matrix"}
              onClick={() => setViewMode("matrix")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "matrix"
                  ? "bg-[#71344F] text-[#F9F7F2] shadow-sm"
                  : "text-[#4E5861] hover:text-[#20232A]"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>24h Matrix</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Curve Summary + Quick Transform Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#354D5C]">
            <span className="h-2 w-2 rounded-full bg-[#71344F]" aria-hidden="true" />
            PEAK <strong className="text-[#20232A]">{formatNumber(stats.peak)} req/s</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#4E5861]">
            AVG <strong className="text-[#20232A]">{formatNumber(stats.avg)} req/s</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#4E5861]">
            FLOOR <strong className="text-[#20232A]">{formatNumber(stats.min)} req/s</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => scaleCurve(1.25)}
            className="inline-flex items-center gap-1 rounded-full border border-[#354D5C]/20 bg-[#F4F0E8] px-3 py-1 text-xs font-medium text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
            <span>+25% Surge</span>
          </button>
          <button
            type="button"
            onClick={() => scaleCurve(0.8)}
            className="inline-flex items-center gap-1 rounded-full border border-[#354D5C]/20 bg-[#F4F0E8] px-3 py-1 text-xs font-medium text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
            <span>-20% Ease</span>
          </button>
          <button
            type="button"
            onClick={flattenCurve}
            className="inline-flex items-center gap-1 rounded-full border border-[#354D5C]/20 bg-[#F4F0E8] px-3 py-1 text-xs font-medium text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            <span>Flatten</span>
          </button>
          {onResetTemplate && (
            <button
              type="button"
              onClick={onResetTemplate}
              className="inline-flex items-center gap-1 rounded-full border border-[#B79A6C]/45 bg-transparent px-3 py-1 text-xs font-medium text-[#7A5F34] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === "curve" ? (
        <div className="mt-5">
          {/* Interactive Bar Curve Canvas */}
          <div
            ref={canvasRef}
            onPointerDown={(e) => {
              if (e.pointerType === "mouse") {
                setIsDragging(true);
                updateFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerMove={(e) => {
              if (isDragging && e.pointerType === "mouse") {
                updateFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
            className="relative flex h-52 select-none items-end gap-1 rounded-xl border border-[#354D5C]/15 bg-gradient-to-b from-[#D9E1E4]/30 via-[#F4F0E8]/40 to-[#E7E0D5]/50 px-2 pb-2 pt-6 sm:h-60 sm:gap-1.5 sm:px-3"
          >
            {/* Reference grid lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-6 flex justify-between border-b border-dashed border-[#354D5C]/15 pb-0.5 font-mono text-[10px] text-[#66727B]"
            >
              <span>{stats.scaleMax} req/s</span>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-1/2 flex justify-between border-b border-dashed border-[#354D5C]/15 pb-0.5 font-mono text-[10px] text-[#66727B]"
            >
              <span>{Math.round(stats.scaleMax / 2)} req/s</span>
            </div>

            {traffic.map((value, hour) => {
              const pct = Math.min(100, Math.max(4, (value / stats.scaleMax) * 100));
              const isSelected = selectedHour === hour;
              const isPeak = value === stats.peak && value > 0;
              return (
                <button
                  key={hour}
                  type="button"
                  onClick={() => setSelectedHour(hour)}
                  aria-label={`Select hour ${String(hour).padStart(2, "0")}:00, currently ${value} requests per second`}
                  aria-pressed={isSelected}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end rounded-t-md focus-visible:z-10"
                >
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-t-md transition-[height,background-color] duration-150 ${
                      isSelected
                        ? "bg-[#71344F] ring-2 ring-[#B79A6C] ring-offset-1 ring-offset-[#F9F7F2]"
                        : isPeak
                          ? "bg-[#354D5C] group-hover:bg-[#71344F]"
                          : "bg-[#91AABD] group-hover:bg-[#354D5C]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Hour tick labels */}
          <div className="mt-1.5 flex justify-between px-2 font-mono text-[10px] text-[#4E5861] sm:px-3">
            <span>00:00</span>
            <span>04:00</span>
            <span>08:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
            <span>23:00</span>
          </div>

          {/* Selected Hour Fine Adjuster */}
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#B79A6C]/35 bg-[#F4F0E8]/85 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 min-w-[4.5rem] items-center justify-center rounded-lg bg-[#71344F] px-2.5 font-mono text-xs font-medium text-[#F9F7F2]">
                {String(selectedHour).padStart(2, "0")}:00
              </span>
              <div>
                <label
                  htmlFor="selected-hour-range"
                  className="block text-xs font-semibold text-[#20232A]"
                >
                  Adjust Selected Hour Traffic
                </label>
                <span className="text-[11px] text-[#4E5861]">
                  Click any bar above or scrub slider (0 – {Math.max(1000, stats.scaleMax)} req/s)
                </span>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-3 sm:max-w-sm">
              <input
                id="selected-hour-range"
                type="range"
                min={0}
                max={Math.max(1000, stats.scaleMax)}
                step={5}
                value={selectedValue}
                onChange={(e) => setHourValue(selectedHour, Number(e.target.value))}
                className="h-2 flex-1 cursor-pointer accent-[#71344F]"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  aria-label={`Hour ${String(selectedHour).padStart(2, "0")}:00 requests per second`}
                  value={selectedValue}
                  onChange={(e) =>
                    setHourValue(selectedHour, e.target.value === "" ? 0 : Number(e.target.value))
                  }
                  className="tabular-nums-mono w-20 rounded-lg border border-[#354D5C]/25 bg-[#F9F7F2] px-2.5 py-1.5 text-right text-sm font-medium text-[#20232A]"
                />
                <span className="font-mono text-[11px] text-[#4E5861]">req/s</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Accessible 24-Hour Precision Numeric Grid */
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {traffic.map((value, hour) => (
            <div
              key={hour}
              className="rounded-xl border border-[#354D5C]/15 bg-[#F4F0E8]/75 p-2.5 transition-colors focus-within:border-[#71344F] focus-within:bg-[#F9F7F2]"
            >
              <label
                htmlFor={`traffic-hour-${hour}`}
                className="block font-mono text-[11px] font-medium text-[#4E5861]"
              >
                {String(hour).padStart(2, "0")}:00
              </label>
              <input
                id={`traffic-hour-${hour}`}
                type="number"
                min={0}
                value={value}
                onChange={(e) =>
                  setHourValue(hour, e.target.value === "" ? 0 : Number(e.target.value))
                }
                className="tabular-nums-mono mt-1 w-full rounded-md border border-[#354D5C]/20 bg-[#F9F7F2] px-2 py-1 text-sm font-medium text-[#20232A]"
              />
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 font-mono text-[11px] text-[#4E5861]">
        Assumptions: {SYSTEM.targetUtilisation * 100}% target utilisation · min {SYSTEM.minInstances}{" "}
        instance/hr · {SYSTEM.scaleUpDelayHours}-hour scale-up delay.
      </p>
    </div>
  );
}
