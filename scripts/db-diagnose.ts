/**
 * Database connection diagnostics for Supabase Postgres.
 * Run: npm run db:diagnose
 */
import dns from "dns";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const { Client } = pg;
const ref = process.env.SUPABASE_URL?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];

async function tryConnect(label: string, connectionString: string) {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000,
  });
  try {
    await client.connect();
    await client.query("SELECT 1");
    await client.end();
    return { label, ok: true as const };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    try {
      await client.end();
    } catch {
      /* ignore */
    }
    return { label, ok: false as const, message };
  }
}

async function main() {
  console.log("=== GreenSkn Supabase DB Diagnostics ===\n");

  const password = process.env.SUPABASE_DB_PASSWORD;
  console.log(`Project ref: ${ref ?? "MISSING"}`);
  console.log(`SUPABASE_DB_PASSWORD: ${password ? `set (${password.length} chars)` : "NOT SET"}`);
  console.log(`SUPABASE_DB_URL: ${process.env.SUPABASE_DB_URL ? "set (custom)" : "not set"}\n`);

  if (!password && !process.env.SUPABASE_DB_URL) {
    console.error("Add SUPABASE_DB_PASSWORD or SUPABASE_DB_URL to .env (uncommented) or Cursor Secrets.");
    process.exit(1);
  }

  if (ref) {
    try {
      const v4 = await dns.promises.lookup(`db.${ref}.supabase.co`, { family: 4 });
      console.log(`db.${ref}.supabase.co IPv4: ${v4.address}`);
    } catch {
      console.log(`db.${ref}.supabase.co IPv4: not available`);
    }
    try {
      const v6 = await dns.promises.lookup(`db.${ref}.supabase.co`, { family: 6 });
      console.log(`db.${ref}.supabase.co IPv6: ${v6.address}`);
    } catch {
      console.log(`db.${ref}.supabase.co IPv6: not available`);
    }
    console.log();
  }

  const attempts: string[] = [];

  if (process.env.SUPABASE_DB_URL) {
    attempts.push(process.env.SUPABASE_DB_URL);
  }

  if (ref && password) {
    attempts.push(
      `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`,
      `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-0-us-east-1.pooler.supabase.com:5432/postgres`,
      `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-0-us-east-1.pooler.supabase.com:6543/postgres`
    );
  }

  for (const url of attempts) {
    const host = url.match(/@([^:/]+)/)?.[1] ?? "unknown";
    const result = await tryConnect(host, url);
    if (result.ok) {
      console.log(`✓ CONNECTED via ${result.label}`);
      console.log("\nPassword is correct. Run: npm run db:migrate");
      process.exit(0);
    }
    console.log(`✗ ${result.label}: ${result.message?.split("\n")[0]}`);
    if (result.message?.includes("password authentication failed")) {
      console.log("\n*** PASSWORD IS INCORRECT ***");
      console.log("Reset in Supabase Dashboard → Settings → Database → Reset database password");
      process.exit(2);
    }
  }

  console.log("\nCould not connect from this environment.");
  console.log("Copy the **Session pooler** URI from Supabase Dashboard → Settings → Database");
  console.log("and set it as SUPABASE_DB_URL in .env, then run npm run db:migrate again.");
  console.log("\nAlternatively, paste supabase/migrations/20260728120000_initial_schema.sql");
  console.log("into the Supabase SQL Editor and run it manually.");
  process.exit(1);
}

main();
