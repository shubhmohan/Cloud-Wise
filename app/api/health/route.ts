import { connection, NextResponse } from "next/server";
import { SYSTEM } from "@/lib/config";

export async function GET() {
  // Wait for an incoming request so env values are read at request time, not at build time.
  await connection();

  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GIT_COMMIT ?? "local";

  return NextResponse.json({
    roll_no: process.env.ROLL_NO ?? "YOUR_ROLL_NO",
    problem: SYSTEM.problem,
    commit: commit.slice(0, 7),
  });
}
