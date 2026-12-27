import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CloudWiseMark } from "@/components/CelestialElements";
import ScenarioClient from "@/components/ScenarioClient";
import { estimate } from "@/lib/calculator";
import { getScenario, type ScenarioRecord } from "@/lib/store";

export const metadata: Metadata = {
  title: "Scenario Detail · CloudWise",
};

// Shareable scenario pages read fresh data from the database for each request.
export const instant = false;

function MessageCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <div className="marble-card flex flex-col items-center rounded-3xl p-8 text-center sm:p-12">
        <CloudWiseMark className="h-12 w-12" />
        <h1 className="font-editorial mt-4 text-3xl font-medium text-[#20232A]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4E5861]">{body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#71344F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
          >
            Go to Cloud Advisor
          </Link>
          <Link
            href="/scenarios"
            className="inline-flex items-center justify-center rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
          >
            View Saved Scenarios
          </Link>
        </div>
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
    return (
      <MessageCard
        title="Could Not Load Scenario"
        body="The database did not respond in time. Please try refreshing in a moment."
      />
    );
  }

  if (!scenario) {
    return (
      <MessageCard
        title="Scenario Not Found"
        body="This shareable scenario link could not be found in the archive."
      />
    );
  }

  const result = estimate(scenario.workload);
  return <ScenarioClient scenario={scenario} result={result} />;
}
