/**
 * Apply SQL migrations to Supabase Postgres.
 * Set SUPABASE_DB_URL (recommended) or SUPABASE_DB_PASSWORD in .env / Cursor Secrets.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const { Client } = pg;

/** Encode passwords that contain @ (common cause of malformed URIs). */
function normalizeConnectionString(raw: string): string {
  if (!raw.includes("@") || raw.match(/@/g)!.length === 1) return raw;
  const withoutProto = raw.replace(/^postgresql:\/\//, "");
  const lastAt = withoutProto.lastIndexOf("@");
  const userPass = withoutProto.slice(0, lastAt);
  const hostDb = withoutProto.slice(lastAt + 1);
  const colon = userPass.indexOf(":");
  if (colon === -1) return raw;
  const user = userPass.slice(0, colon);
  const password = userPass.slice(colon + 1);
  return `postgresql://${user}:${encodeURIComponent(password)}@${hostDb}`;
}

function buildConnectionCandidates(): string[] {
  const urls: string[] = [];
  if (process.env.SUPABASE_DB_URL) {
    urls.push(normalizeConnectionString(process.env.SUPABASE_DB_URL));
  }

  const password = process.env.SUPABASE_DB_PASSWORD;
  const ref = process.env.SUPABASE_URL?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
  if (!password || !ref) return urls;

  const regions = [
    "us-east-1", "us-east-2", "us-west-1", "us-west-2",
    "eu-west-1", "eu-west-2", "eu-central-1",
    "ap-southeast-1", "ap-southeast-2", "ap-northeast-1", "ap-south-1",
    "ca-central-1", "sa-east-1",
  ];
  for (let cluster = 0; cluster <= 5; cluster++) {
    for (const region of regions) {
      urls.push(
        `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-${cluster}-${region}.pooler.supabase.com:5432/postgres`,
        `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-${cluster}-${region}.pooler.supabase.com:6543/postgres`
      );
    }
  }
  urls.push(`postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`);
  return [...new Set(urls)];
}

async function connect(): Promise<pg.Client> {
  const candidates = buildConnectionCandidates();
  if (candidates.length === 0) {
    throw new Error("Set SUPABASE_DB_URL or SUPABASE_DB_PASSWORD in .env");
  }

  let lastError: Error | null = null;
  let sawTenantNotFound = false;
  for (const connectionString of candidates) {
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000 });
    try {
      await client.connect();
      return client;
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (lastError.message.includes("password authentication failed")) {
        throw new Error("SUPABASE_DB_PASSWORD is incorrect. Reset it in Supabase Dashboard → Database settings.");
      }
      if (lastError.message.includes("tenant/user")) sawTenantNotFound = true;
      try {
        await client.end();
      } catch {
        /* ignore */
      }
    }
  }
  if (sawTenantNotFound) {
    const usesDirectHost = process.env.SUPABASE_DB_URL?.includes("db.") && !process.env.SUPABASE_DB_URL?.includes("pooler");
    throw new Error(
      (usesDirectHost
        ? "SUPABASE_DB_URL uses the direct host (db.*.supabase.co) which is IPv6-only and unreachable here.\n"
        : "") +
        "Use the **Session pooler** URI from Supabase Dashboard → Database → Connection string\n" +
        "(host must be aws-X-REGION.pooler.supabase.com, port 5432).\n" +
        "If your password contains @, it will be auto-encoded — or paste the URI exactly as shown in the dashboard.\n" +
        "Alternative: run supabase/migrations/20260728120000_initial_schema.sql in the SQL Editor."
    );
  }
  throw lastError ?? new Error("Could not connect to Supabase Postgres.");
}

async function main() {
  const client = await connect();
  console.log("Connected to Supabase Postgres.");

  const migrationsDir = path.resolve(__dirname, "../supabase/migrations");
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    console.log(`Applying ${file}...`);
    await client.query(sql);
    console.log(`  ✓ ${file}`);
  }

  await client.end();
  console.log("Migrations applied successfully.");
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
