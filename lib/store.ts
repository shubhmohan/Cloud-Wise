import fs from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import type { Workload } from "./calculator";

export interface ScenarioRecord {
  id: string;
  name: string;
  workload: Workload;
  createdAt: string;
}

interface DbRow {
  id: string;
  name: string;
  workload: Workload | string;
  created_at: string | Date;
}

const globalForDb = globalThis as unknown as {
  __cloudwisePool?: Pool;
  __cloudwiseSchema?: Promise<void>;
};

function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getPool(): Pool {
  if (!globalForDb.__cloudwisePool) {
    const connectionString = process.env.DATABASE_URL as string;
    const isLocal =
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
    globalForDb.__cloudwisePool = new Pool({
      connectionString,
      max: 3,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
    });
    // A broken idle connection must not crash the serverless function.
    globalForDb.__cloudwisePool.on("error", (error) => {
      console.error("Postgres pool error:", error.message);
    });
  }
  return globalForDb.__cloudwisePool;
}

function ensureSchema(): Promise<void> {
  if (!globalForDb.__cloudwiseSchema) {
    globalForDb.__cloudwiseSchema = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS scenarios (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          workload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`
      )
      .then(() => undefined)
      .catch((error) => {
        // Allow the next request to retry if the database was briefly down.
        globalForDb.__cloudwiseSchema = undefined;
        throw error;
      });
  }
  return globalForDb.__cloudwiseSchema;
}

// Local development fallback (file store). Cloud deployments must set DATABASE_URL.
const LOCAL_FILE = path.join(process.cwd(), ".data", "scenarios.json");

async function readLocal(): Promise<ScenarioRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocal(records: ScenarioRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(records, null, 2), "utf8");
}

export function storageMode(): "postgres" | "local-file" {
  return hasDatabase() ? "postgres" : "local-file";
}

export async function saveScenario(name: string, workload: Workload): Promise<ScenarioRecord> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (hasDatabase()) {
    await ensureSchema();
    await getPool().query(
      "INSERT INTO scenarios (id, name, workload, created_at) VALUES ($1, $2, $3, $4)",
      [id, name, JSON.stringify(workload), createdAt]
    );
  } else {
    if (process.env.VERCEL) {
      throw new Error("DATABASE_URL is not set. Connect a Neon or Supabase Postgres database.");
    }
    const records = await readLocal();
    records.push({ id, name, workload, createdAt });
    await writeLocal(records);
  }

  return { id, name, workload, createdAt };
}

function toRecord(row: DbRow): ScenarioRecord {
  return {
    id: row.id,
    name: row.name,
    workload: typeof row.workload === "string" ? JSON.parse(row.workload) : row.workload,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listScenarios(): Promise<ScenarioRecord[]> {
  if (hasDatabase()) {
    await ensureSchema();
    const result = await getPool().query(
      "SELECT id, name, workload, created_at FROM scenarios ORDER BY created_at DESC LIMIT 200"
    );
    return (result.rows as DbRow[]).map(toRecord);
  }
  const records = await readLocal();
  return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getScenario(id: string): Promise<ScenarioRecord | null> {
  if (!/^[a-zA-Z0-9-]{6,64}$/.test(id)) return null;

  if (hasDatabase()) {
    await ensureSchema();
    const result = await getPool().query(
      "SELECT id, name, workload, created_at FROM scenarios WHERE id = $1",
      [id]
    );
    const row = result.rows[0] as DbRow | undefined;
    return row ? toRecord(row) : null;
  }

  const records = await readLocal();
  return records.find((r) => r.id === id) ?? null;
}
