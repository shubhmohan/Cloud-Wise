import { connection, NextResponse } from "next/server";
import { getScenario } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  const { id } = await context.params;
  try {
    const scenario = await getScenario(id);
    if (!scenario) {
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    }
    return NextResponse.json({ scenario });
  } catch (error) {
    return NextResponse.json(
      { error: "Could not load the scenario.", details: String(error) },
      { status: 500 }
    );
  }
}
