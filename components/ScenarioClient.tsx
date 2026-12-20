"use client";

import Link from "next/link";
import type { EstimateResult } from "@/lib/calculator";
import type { ScenarioRecord } from "@/lib/store";
import Results from "./Results";

interface Props {
  scenario: ScenarioRecord;
  result: EstimateResult;
}

export default function ScenarioClient({ scenario, result }: Props) {
  return (
    <div className="container">
      <div className="breadcrumb">
        <Link href="/" className="link">Advisor</Link> / <Link href="/scenarios" className="link">Saved scenarios</Link> /{" "}
        <span>{scenario.name}</span>
      </div>
      <div className="hero hero-small">
        <h1>{scenario.name}</h1>
        <p>Saved scenario · {new Date(scenario.createdAt).toLocaleString("en-IN")}</p>
      </div>
      <Results result={result} defaultSaveName={scenario.name} scenarioId={scenario.id} />
    </div>
  );
}
