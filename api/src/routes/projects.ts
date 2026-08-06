import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

async function getAssignedProjectIds(userId: string, role: string): Promise<string[] | null> {
  if (role === "administrator") return null;

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("project_assignments")
    .select("project_id")
    .eq("user_id", userId);

  if (!data?.length) return null;
  return data.map((r) => r.project_id);
}

/** GET /api/projects */
projectsRouter.get("/", async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const assignedIds = await getAssignedProjectIds(req.authUser!.id, req.authUser!.role || "research_associate");

    let query = supabase
      .from("projects")
      .select("id, legacy_id, name, fruit_type, status, description, drive_folder_url, created_at")
      .order("name");

    if (assignedIds?.length) {
      query = query.in("id", assignedIds);
    }

    const { data, error } = await query;
    if (error) throw error;

    const projects = (data ?? []).map((p) => ({
      id: p.legacy_id ?? p.id,
      uuid: p.id,
      name: p.name,
      fruitType: p.fruit_type,
      status: p.status,
      description: p.description,
      driveFolderUrl: p.drive_folder_url,
      activeTrialsCount: 0,
      imageCount: 0,
    }));

    return res.json({ projects });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch projects";
    return res.status(500).json({ error: message });
  }
});

/** GET /api/projects/:id */
projectsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const id = req.params.id;

    const isUuid = /^[0-9a-f-]{36}$/i.test(id);
    const { data, error } = isUuid
      ? await supabase
          .from("projects")
          .select("id, legacy_id, name, fruit_type, status, description, drive_folder_url, drive_folder_id")
          .eq("id", id)
          .maybeSingle()
      : await supabase
          .from("projects")
          .select("id, legacy_id, name, fruit_type, status, description, drive_folder_url, drive_folder_id")
          .eq("legacy_id", id)
          .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: "Project not found" });

    return res.json({
      id: data.legacy_id ?? data.id,
      uuid: data.id,
      name: data.name,
      fruitType: data.fruit_type,
      status: data.status,
      description: data.description,
      driveFolderUrl: data.drive_folder_url,
      driveFolderId: data.drive_folder_id,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch project";
    return res.status(500).json({ error: message });
  }
});
