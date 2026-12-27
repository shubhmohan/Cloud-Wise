"use client";

import { ArrowLeft, ChevronRight, Database, Globe2, Lock, Server, Users } from "lucide-react";
import Link from "next/link";
import type { EstimateResult } from "@/lib/calculator";
import { formatNumber } from "@/lib/format";
import type { ScenarioRecord } from "@/lib/store";
import Results from "./Results";

interface ScenarioClientProps {
  scenario: ScenarioRecord;
  result: EstimateResult;
}

function formatScenarioTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function ScenarioClient({ scenario, result }: ScenarioClientProps) {
  const w = scenario.workload;
  const peak = Math.max(...w.traffic);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#4E5861]">
        <Link href="/" className="font-medium hover:text-[#71344F]">
          Advisor
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#B79A6C]" aria-hidden="true" />
        <Link href="/scenarios" className="font-medium hover:text-[#71344F]">
          Saved Scenarios
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#B79A6C]" aria-hidden="true" />
        <span aria-current="page" className="font-semibold text-[#71344F]">
          {scenario.name}
        </span>
      </nav>

      {/* Scenario Header Summary */}
      <section className="marble-card mb-8 rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B79A6C]/25 pb-5">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
              Archived Scenario Record · {formatScenarioTimestamp(scenario.createdAt)} IST
            </span>
            <h1 className="font-editorial mt-2 text-4xl font-medium text-[#20232A] sm:text-5xl">
              {scenario.name}
            </h1>
          </div>

          <Link
            href="/scenarios"
            className="inline-flex items-center gap-2 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-4 py-2 text-xs font-semibold text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Saved Scenarios</span>
          </Link>
        </div>

        {/* Workload Snapshot Chips */}
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              <Users className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
              Users
            </dt>
            <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
              {formatNumber(w.users)}
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              <Server className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
              Peak Load
            </dt>
            <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
              {formatNumber(peak)} req/s
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              <Database className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
              Storage
            </dt>
            <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
              {formatNumber(w.storageGb)} GB
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              <Globe2 className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
              Transfer Out
            </dt>
            <dd className="tabular-nums-mono mt-1 text-base font-semibold text-[#20232A]">
              {formatNumber(w.dataOutGb)} GB
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              OS Control
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#20232A]">
              {w.needsOsControl ? "Required" : "Not needed"}
            </dd>
          </div>
          <div className="rounded-xl border border-[#354D5C]/15 bg-[#F9F7F2] p-3">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
              <Lock className="h-3 w-3 text-[#71344F]" aria-hidden="true" />
              Data Policy
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#20232A]">
              {w.dataOnCampus ? "On-Campus" : "Unrestricted"}
            </dd>
          </div>
        </dl>
      </section>

      <Results result={result} defaultSaveName={scenario.name} scenarioId={scenario.id} />
    </div>
  );
}
