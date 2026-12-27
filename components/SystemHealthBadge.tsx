"use client";

import { Activity, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface HealthPayload {
  roll_no: string;
  problem: number;
  commit: string;
}

export default function SystemHealthBadge() {
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/health");
        if (!res.ok) {
          setError(true);
          return;
        }
        const data = (await res.json()) as HealthPayload;
        setHealth(data);
      } catch {
        setError(true);
      }
    };
    void check();
  }, []);

  return (
    <div className="olympus-sky-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#354D5C]">
          <Activity className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
          <span>Live API Health Telemetry</span>
        </div>
        <span className="font-mono text-[11px] text-[#7A5F34]">GET /api/health</span>
      </div>

      {error ? (
        <p className="mt-3 flex items-center gap-2 text-xs text-[#71344F]">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>Health endpoint did not respond.</span>
        </p>
      ) : !health ? (
        <p className="mt-3 font-mono text-xs text-[#4E5861]">Querying serverless runtime...</p>
      ) : (
        <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              Problem
            </dt>
            <dd className="tabular-nums-mono mt-1 text-sm font-semibold text-[#20232A]">
              #{health.problem}
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              Roll No
            </dt>
            <dd className="tabular-nums-mono mt-1 truncate text-sm font-semibold text-[#20232A]">
              {health.roll_no}
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              Build Ref
            </dt>
            <dd className="tabular-nums-mono mt-1 text-sm font-semibold text-[#71344F]">
              {health.commit}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
