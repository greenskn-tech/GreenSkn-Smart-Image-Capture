import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

export const formulationsRouter = Router({ mergeParams: true });
formulationsRouter.use(requireAuth);

/** GET /api/formulations/:trialId */
formulationsRouter.get("/:trialId", async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const trialId = req.params.trialId;

    const isUuid = /^[0-9a-f-]{36}$/i.test(trialId);
    let trialUuid = trialId;

    if (!isUuid) {
      const { data: trial } = await supabase
        .from("trials")
        .select("id")
        .eq("legacy_id", trialId)
        .maybeSingle();
      if (!trial) return res.status(404).json({ error: "Trial not found" });
      trialUuid = trial.id;
    }

    const { data, error } = await supabase
      .from("formulations")
      .select("id, legacy_id, trial_id, code, name, description, chemical_type")
      .eq("trial_id", trialUuid)
      .order("code");

    if (error) throw error;

    const formulations = (data ?? []).map((f) => ({
      id: f.legacy_id ?? f.id,
      uuid: f.id,
      trialId,
      code: f.code,
      name: f.name,
      description: f.description,
      chemicalType: f.chemical_type,
    }));

    return res.json({ formulations });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch formulations";
    return res.status(500).json({ error: message });
  }
});
