import { Request, Response, NextFunction } from "express";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { getSupabaseAdmin } from "../lib/supabase.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role?: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: "Authorization Bearer token required" });
  }

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return res.status(500).json({ error: "Supabase not configured" });
  }

  const supabase = createClient(url, anonKey);
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user?.email) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  let role = "research_associate";
  try {
    const admin = getSupabaseAdmin();
    const { data: profile } = await admin
      .from("user_profiles")
      .select("role, name")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role) role = profile.role;
    req.authUser = {
      id: user.id,
      email: user.email,
      name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name,
      role,
    };
  } catch {
    req.authUser = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.user_metadata?.name,
      role,
    };
  }

  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) return next();

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return next();

  const supabase = createClient(url, anonKey);
  const { data: { user } } = await supabase.auth.getUser(token);

  if (user?.email) {
    req.authUser = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.user_metadata?.name,
    };
  }

  next();
}
