"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { EstimateResult, Workload } from "@/lib/calculator";
import { DEFAULT_VM_SIZE, type VmSizeKey } from "@/lib/config";
import { DEFAULT_WORKLOAD } from "@/lib/templates";
import { TempleDivider } from "./CelestialElements";
import HeroSection from "./HeroSection";
import Results from "./Results";
import WorkloadForm from "./WorkloadForm";

export default function AdvisorClient() {
  const [workload, setWorkload] = useState<Workload>(DEFAULT_WORKLOAD);
  const [vmSize, setVmSize] = useState<VmSizeKey>(DEFAULT_VM_SIZE);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (input: Workload, vm: VmSizeKey) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, vmSize: vm }),
      });
      const data = await res.json();
      if (!res.ok) {
        const details = Array.isArray(data.details) ? data.details.join(" ") : "";
        setError([data.error, details].filter(Boolean).join(" ") || "Could not calculate the estimate.");
        return;
      }
      setResult(data as EstimateResult);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void calculate(DEFAULT_WORKLOAD, DEFAULT_VM_SIZE);
  }, [calculate]);

  const scrollToWorkspace = () => {
    const el = document.getElementById("advisor-workspace");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      <HeroSection onExploreClick={scrollToWorkspace} />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <TempleDivider label="The Cloud Observatory" className="mb-10" />

        <section
          id="advisor-workspace"
          aria-labelledby="observatory-heading"
          className="scroll-mt-24 space-y-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71344F]">
                Interactive Advisor
              </span>
              <h2
                id="observatory-heading"
                className="font-editorial mt-1 text-4xl font-medium tracking-tight text-[#20232A] sm:text-5xl"
              >
                Model Your Workload <em className="font-normal italic text-[#354D5C]">Horizon</em>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5861] sm:text-base">
                Adjust users, storage, outbound transfer, governance rules, and the 24-hour demand
                curve below to compute real-time service recommendations and cost simulations.
              </p>
            </div>
            <div className="rounded-full border border-[#B79A6C]/45 bg-[#F9F7F2] px-4 py-2 font-mono text-[11px] text-[#4E5861]">
              Currency: <strong className="text-[#20232A]">INR (₹)</strong> · Illustrative ABES Cloud
            </div>
          </div>

          <WorkloadForm
            workload={workload}
            vmSize={vmSize}
            onChange={setWorkload}
            onVmSizeChange={(nextVm) => {
              setVmSize(nextVm);
              void calculate(workload, nextVm);
            }}
            onCalculate={() => void calculate(workload, vmSize)}
            onCalculateWith={(nextWorkload, nextVm) => {
              setWorkload(nextWorkload);
              setVmSize(nextVm);
              void calculate(nextWorkload, nextVm);
            }}
            loading={loading}
          />

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-[#71344F]/45 bg-[#71344F]/10 p-4 text-sm text-[#54243B]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#71344F]" aria-hidden="true" />
              <div>
                <strong className="font-semibold">Estimate Error:</strong> {error}
              </div>
            </div>
          )}

          {loading && !result && (
            <div
              role="status"
              className="marble-card flex items-center justify-center gap-3 rounded-3xl p-12 text-sm text-[#354D5C]"
            >
              <Loader2 className="h-5 w-5 animate-spin text-[#71344F]" aria-hidden="true" />
              <span>Consulting the observatory engine...</span>
            </div>
          )}

          {result && (
            <div className="pt-2">
              <TempleDivider label="Observatory Output" className="mb-8" />
              <Results result={result} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
