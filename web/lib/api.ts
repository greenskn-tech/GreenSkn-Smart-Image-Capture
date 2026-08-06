const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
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

export async function getProjects(): Promise<Project[]> {
  const data = await fetchApi<{ projects: Project[] }>("/api/projects");
  return data.projects;
}

export async function getHealth() {
  return fetchApi<{
    status: string;
    system: string;
    version: string;
    supabase: boolean;
    driveRoot: boolean;
  }>("/api/health");
}
