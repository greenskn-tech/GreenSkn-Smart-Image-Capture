import { createClient } from "@/lib/supabase/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export async function fetchApiWithAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error ${res.status}`);
  }
  return res.json();
}

export interface Project {
  id: string;
  uuid: string;
  name: string;
  fruitType: string;
  status: string;
  description?: string;
}

export interface Trial {
  id: string;
  uuid: string;
  code: string;
  name: string;
}

export interface Formulation {
  id: string;
  uuid: string;
  code: string;
  name: string;
}

export async function getProjects(): Promise<Project[]> {
  const data = await fetchApiWithAuth<{ projects: Project[] }>("/api/projects");
  return data.projects;
}

export async function getTrials(projectId: string): Promise<Trial[]> {
  const data = await fetchApiWithAuth<{ trials: Trial[] }>(`/api/trials/${projectId}`);
  return data.trials;
}

export async function getFormulations(trialId: string): Promise<Formulation[]> {
  const data = await fetchApiWithAuth<{ formulations: Formulation[] }>(`/api/formulations/${trialId}`);
  return data.formulations;
}

export async function getHealth() {
  return fetch(`${API_URL}/api/health`, { cache: "no-store" }).then((r) => r.json());
}
