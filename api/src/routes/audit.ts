import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

export const auditRouter = Router();
auditRouter.use(requireAuth);

/** GET /api/audit — audit logs (admin & project lead only) */
auditRouter.get("/", async (req: Request, res: Response) => {
  try {
    const role = req.authUser?.role || "research_associate";
    if (!["administrator", "project_lead"].includes(role)) {
      return res.status(403).json({ error: "Insufficient permissions to view audit logs" });
    }

    const supabase = getSupabaseAdmin();
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return res.json({ logs: data ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch audit logs";
    return res.status(500).json({ error: message });
  }
});
