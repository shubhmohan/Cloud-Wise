"use client";

import {
  BookmarkPlus,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { totalFor, type EstimateResult } from "@/lib/calculator";
import { IAAS_VMS } from "@/lib/config";
import { formatINR } from "@/lib/format";
import { downloadReportPdf } from "@/lib/pdf";
import BreakEvenSection from "./BreakEvenSection";
import CostComparisonSection from "./CostComparisonSection";
import ElasticitySimulator from "./ElasticitySimulator";

interface ResultsProps {
  result: EstimateResult;
  defaultSaveName?: string;
  scenarioId?: string;
}

export default function Results({
  result,
  defaultSaveName = "",
  scenarioId,
}: ResultsProps) {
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
  const cheapestTotal = totalFor(costs.options, costs.cheapest);
  const simulatedVm = IAAS_VMS[mixedPlan.vmSize];

  const saveScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    const name = saveName.trim();
    if (!name) {
      setSaveError("Enter a scenario title before saving.");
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

  const sharePath = savedId ? `/scenario/${savedId}` : "";

  const copyLink = async () => {
    if (!savedId || typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${sharePath}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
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
      setPdfError("Could not generate the PDF report. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* 1. Sovereign Recommendation Hero Panel */}
      <section aria-labelledby="recommendation-heading" className="plum-elevation rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#71344F]/20 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#71344F]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CloudWise Advisory Verdict</span>
            </div>
            <h2 id="recommendation-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A] sm:text-4xl">
              Recommended Architecture
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#B79A6C]/50 bg-[#F9F7F2] px-3 py-1.5 font-mono text-[11px] text-[#4E5861]">
              VM Tier: <strong className="capitalize text-[#20232A]">{mixedPlan.vmSize}</strong> (₹
              {simulatedVm.pricePerHour}/hr)
            </span>
            <button
              type="button"
              onClick={exportPdf}
              disabled={pdfLoading}
              className="inline-flex items-center gap-2 rounded-full border border-[#354D5C]/30 bg-[#F9F7F2] px-4 py-2 text-xs font-semibold text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pdfLoading ? "Preparing PDF..." : "Export PDF Report"}</span>
            </button>
          </div>
        </div>

        {pdfError && (
          <p role="alert" className="mt-4 rounded-xl border border-[#71344F]/40 bg-[#71344F]/10 px-4 py-2.5 text-xs text-[#54243B]">
            {pdfError}
          </p>
        )}

        {/* Three Crown Metric Pillars */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#71344F]/40 bg-[#F9F7F2] p-5 shadow-sm">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71344F]">
              Service Model
            </span>
            <p className="font-editorial mt-2 text-4xl font-semibold text-[#71344F]">
              {recommendation.serviceModel}
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              {recommendation.serviceModel === "IaaS"
                ? "Infrastructure Control & Virtual Machines"
                : recommendation.serviceModel === "PaaS"
                  ? "Managed Platform & Application Runtime"
                  : "Turnkey Software Subscription"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#B79A6C]/45 bg-[#F9F7F2] p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A5F34]">
              Deployment Model
            </span>
            <p className="font-editorial mt-2 text-4xl font-semibold capitalize text-[#20232A]">
              {recommendation.deploymentModel}
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              {recommendation.deploymentModel === "hybrid"
                ? "Campus data residency + cloud peak bursting"
                : recommendation.deploymentModel === "private"
                  ? "Dedicated on-campus residency"
                  : "Multi-tenant public cloud infrastructure"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#354D5C]/25 bg-[#F9F7F2] p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#354D5C]">
              Lowest Monthly Estimate
            </span>
            <p className="tabular-nums-mono mt-2 text-3xl font-semibold text-[#20232A]">
              {formatINR(cheapestTotal)}
              <span className="text-sm font-normal text-[#4E5861]"> /mo</span>
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              via <strong className="text-[#71344F]">{costs.cheapest}</strong>
            </p>
          </div>
        </div>

        {/* Architectural Reasoning */}
        <div className="mt-6 rounded-2xl border border-[#B79A6C]/30 bg-[#F4F0E8]/75 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#4E5861]">
              Decision Rationale
            </h3>
            <Link
              href="/how-we-decide"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#71344F] underline decoration-[#71344F]/40 underline-offset-4 hover:text-[#54243B]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Inspect full decision rules</span>
            </Link>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-[#20232A]">
            {recommendation.reasons.map((reason, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#71344F]"
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Five-Option Cost Comparison */}
      <CostComparisonSection options={costs.options} cheapest={costs.cheapest} />

      {/* 3. 24-Hour Elasticity Simulator */}
      <ElasticitySimulator elasticity={elasticity} vmSize={mixedPlan.vmSize} />

      {/* 4. Mixed Plan & Break-Even Analysis */}
      <BreakEvenSection mixedPlan={mixedPlan} breakEven={breakEven} options={costs.options} />

      {/* 5. Persist Scenario & Model Assumptions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="save-scenario-heading"
          className="marble-card rounded-3xl p-5 sm:p-7 lg:col-span-6"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
            Archival Persistence
          </span>
          <h2 id="save-scenario-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
            Save &amp; Share Scenario
          </h2>
          <p className="mt-2 text-sm text-[#4E5861]">
            Store this workload via <code className="font-mono text-[#71344F]">POST /api/scenarios</code>{" "}
            to generate a shareable link and compare it side-by-side on the{" "}
            <Link href="/scenarios" className="font-semibold text-[#71344F] underline underline-offset-4">
              Scenarios
            </Link>{" "}
            page.
          </p>

          {!scenarioId && !savedId && (
            <form onSubmit={saveScenario} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="scenario-name-input" className="visually-hidden">
                Scenario name
              </label>
              <input
                id="scenario-name-input"
                type="text"
                placeholder="e.g. College ERP 800 students"
                value={saveName}
                maxLength={80}
                onChange={(e) => setSaveName(e.target.value)}
                className="flex-1 rounded-full border border-[#354D5C]/25 bg-white px-4 py-2.5 text-sm text-[#20232A] placeholder:text-[#66727B]"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#71344F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F7F2] transition-colors hover:bg-[#54243B] disabled:opacity-60"
              >
                <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? "Saving..." : "Save Scenario"}</span>
              </button>
            </form>
          )}

          {saveError && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[#71344F]/40 bg-[#71344F]/10 px-3.5 py-2 text-xs font-medium text-[#54243B]"
            >
              {saveError}
            </p>
          )}

          {savedId && (
            <div className="olympus-sky-panel mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#354D5C]">
                  Shareable Scenario Link
                </span>
                <Link
                  href={sharePath}
                  className="mt-0.5 inline-flex items-center gap-1.5 break-all font-mono text-xs font-medium text-[#71344F] underline underline-offset-4"
                >
                  <span>{sharePath}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </Link>
              </div>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#354D5C]/30 bg-[#F9F7F2] px-4 py-2 text-xs font-semibold text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#354D5C]" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        <section
          aria-labelledby="assumptions-heading"
          className="marble-card rounded-3xl p-5 sm:p-7 lg:col-span-6"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
            Model Parameters
          </span>
          <h2 id="assumptions-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
            Simulation Assumptions
          </h2>
          <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#4E5861] sm:text-sm">
            {result.assumptions.map((a, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-medium text-[#7A5F34]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </motion.div>
  );
}
