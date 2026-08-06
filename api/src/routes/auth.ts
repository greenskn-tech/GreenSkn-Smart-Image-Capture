import { Router, Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";

export const authRouter = Router();

async function getUserFromToken(req: Request) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return null;

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
  const { data: { user } } = await supabase.auth.getUser(token);
  return user;
}

/** GET /api/auth/profile */
authRouter.get("/profile", requireAuth, async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("id, name, email, role, avatar_url")
      .eq("id", req.authUser!.id)
      .maybeSingle();

    return res.json({
      id: req.authUser!.id,
      email: req.authUser!.email,
      name: profile?.name || req.authUser!.name || req.authUser!.email.split("@")[0],
      role: profile?.role || "research_associate",
      avatarUrl: profile?.avatar_url,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load profile";
    return res.status(500).json({ error: message });
  }
});

/** POST /api/auth/sync-profile — upsert user_profiles after SSO login */
authRouter.post("/sync-profile", async (req: Request, res: Response) => {
  const user = await getUserFromToken(req);
  if (!user?.email) {
    return res.status(401).json({ error: "Invalid session" });
  }

  try {
    const supabase = getSupabaseAdmin();
    const name =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email.split("@")[0];

    const { data, error } = await supabase
      .from("user_profiles")
      .upsert(
        {
          id: user.id,
          email: user.email,
          name,
          avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
        },
        { onConflict: "id" }
      )
      .select()
      .maybeSingle();

    if (error) {
      if (error.code === "PGRST205" || error.code === "42P01") {
        return res.json({
          synced: false,
          hint: "Run database migration first",
          user: { id: user.id, email: user.email, name },
        });
      }
      throw error;
    }

    return res.json({ synced: true, profile: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Profile sync failed";
    return res.status(500).json({ error: message });
  }
});

/** POST /api/auth/logout — client clears session; server acknowledges */
authRouter.post("/logout", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Sign out via Supabase client" });
});
