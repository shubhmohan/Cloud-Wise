import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import ScenarioClient from "@/components/ScenarioClient";
import { estimate } from "@/lib/calculator";
import { getScenario, type ScenarioRecord } from "@/lib/store";

export const metadata: Metadata = {
  title: "CloudWise scenario",
};

// Shareable scenario pages read fresh data from the database for each request.
export const instant = false;

function MessageCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="container">
      <div className="card empty-state">
        <h2>{title}</h2>
        <p className="muted">{body}</p>
        <p style={{ marginTop: 12 }}>
          <Link href="/" className="btn btn-primary">Go to the advisor</Link>
        </p>
      </div>
    </div>
  );
}

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  let scenario: ScenarioRecord | null = null;
  try {
    scenario = await getScenario(id);
  } catch {
    return <MessageCard title="Could not load this scenario" body="The database did not answer. Try again in a moment." />;
  }

  if (!scenario) {
    return <MessageCard title="Scenario not found" body="This shareable link is wrong, or the scenario was not saved." />;
  }

  const result = estimate(scenario.workload);
  return <ScenarioClient scenario={scenario} result={result} />;
}
