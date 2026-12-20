import { connection, NextResponse } from "next/server";
import { validateWorkload } from "@/lib/calculator";
import { listScenarios, saveScenario, storageMode } from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const scenarios = await listScenarios();
    return NextResponse.json({ scenarios, storage: storageMode() });
  } catch (error) {
    return NextResponse.json(
      { error: "Could not load saved scenarios.", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Body must be a JSON object." }, { status: 400 });
  }
  const raw = body as Record<string, unknown>;

  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Scenario name is required." }, { status: 400 });
  }
  if (name.length > 80) {
    return NextResponse.json({ error: "Scenario name must be 80 characters or fewer." }, { status: 400 });
  }

  const checked = validateWorkload(raw.workload);
  if (!checked.ok) {
    return NextResponse.json(
      { error: "Invalid workload.", details: checked.errors },
      { status: 400 }
    );
  }

  try {
    const scenario = await saveScenario(name, checked.value);
    return NextResponse.json({ scenario }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          "Could not save the scenario. Check that DATABASE_URL is set and the database is reachable.",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
