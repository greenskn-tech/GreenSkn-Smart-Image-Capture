/**
 * Seed Supabase with mock R&D data from src/data/mockData.ts
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import {
  MOCK_PROJECTS,
  MOCK_TRIALS,
  MOCK_FORMULATIONS,
} from "../src/data/mockData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required");

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  console.log("Seeding projects...");
  for (const p of MOCK_PROJECTS) {
    const { error } = await supabase.from("projects").upsert(
      {
        legacy_id: p.id,
        name: p.name,
        fruit_type: p.fruitType,
        status: p.status,
        description: p.description,
        drive_folder_url: p.driveFolderUrl,
      },
      { onConflict: "legacy_id" }
    );
    if (error) throw new Error(`projects ${p.id}: ${error.message}`);
  }

  const { data: projects } = await supabase.from("projects").select("id, legacy_id");
  const projectMap = new Map((projects ?? []).map((p) => [p.legacy_id, p.id]));

  console.log("Seeding trials...");
  for (const t of MOCK_TRIALS) {
    const projectUuid = projectMap.get(t.projectId);
    if (!projectUuid) continue;
    const { error } = await supabase.from("trials").upsert(
      {
        legacy_id: t.id,
        project_id: projectUuid,
        name: t.name,
        code: t.code,
        current_observation_day: t.currentObservationDay,
        total_observation_days: t.totalObservationDays,
        status: t.status,
      },
      { onConflict: "legacy_id" }
    );
    if (error) throw new Error(`trials ${t.id}: ${error.message}`);
  }

  const { data: trials } = await supabase.from("trials").select("id, legacy_id");
  const trialMap = new Map((trials ?? []).map((t) => [t.legacy_id, t.id]));

  console.log("Seeding formulations...");
  for (const f of MOCK_FORMULATIONS) {
    const trialUuid = trialMap.get(f.trialId);
    if (!trialUuid) continue;
    const { error } = await supabase.from("formulations").upsert(
      {
        legacy_id: f.id,
        trial_id: trialUuid,
        code: f.code,
        name: f.name,
        description: f.description,
        chemical_type: f.chemicalType,
      },
      { onConflict: "legacy_id" }
    );
    if (error) throw new Error(`formulations ${f.id}: ${error.message}`);
  }

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
