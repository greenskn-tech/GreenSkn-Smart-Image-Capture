import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

export const trialsRouter = Router({ mergeParams: true });
trialsRouter.use(requireAuth);

/** GET /api/trials/:projectId */
trialsRouter.get("/:projectId", async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const projectId = req.params.projectId;

    const isUuid = /^[0-9a-f-]{36}$/i.test(projectId);
    let projectUuid = projectId;

    if (!isUuid) {
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("legacy_id", projectId)
        .maybeSingle();
      if (!project) return res.status(404).json({ error: "Project not found" });
      projectUuid = project.id;
    }

    const { data, error } = await supabase
      .from("trials")
      .select("id, legacy_id, project_id, name, code, current_observation_day, total_observation_days, status")
      .eq("project_id", projectUuid)
      .order("code");

    if (error) throw error;

    const trials = (data ?? []).map((t) => ({
      id: t.legacy_id ?? t.id,
      uuid: t.id,
      projectId,
      name: t.name,
      code: t.code,
      currentObservationDay: t.current_observation_day,
      totalObservationDays: t.total_observation_days,
      status: t.status,
    }));

    return res.json({ trials });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch trials";
    return res.status(500).json({ error: message });
  }
});
