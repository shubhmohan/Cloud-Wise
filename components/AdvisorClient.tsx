"use client";

import { useCallback, useEffect, useState } from "react";
import type { EstimateResult, Workload } from "@/lib/calculator";
import { DEFAULT_WORKLOAD } from "@/lib/templates";
import Results from "./Results";
import WorkloadForm from "./WorkloadForm";

export default function AdvisorClient() {
  const [workload, setWorkload] = useState<Workload>(DEFAULT_WORKLOAD);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (input: Workload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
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
    void calculate(DEFAULT_WORKLOAD);
  }, [calculate]);

  return (
    <div className="container">
      <div className="hero">
        <h1>CloudWise</h1>
        <p>
          Find the right cloud service model and deployment model for your startup, compare monthly costs on the
          fictional ABES Cloud rate card, and see how auto-scaling behaves over 24 hours.
        </p>
      </div>

      <WorkloadForm
        workload={workload}
        onChange={setWorkload}
        onCalculate={() => void calculate(workload)}
        onCalculateWith={(w) => {
          setWorkload(w);
          void calculate(w);
        }}
        loading={loading}
      />

      {error && <p className="notice notice-error">{error}</p>}
      {loading && !result && <p className="notice notice-info">Calculating your estimate...</p>}
      {result && <Results result={result} />}
    </div>
  );
}
