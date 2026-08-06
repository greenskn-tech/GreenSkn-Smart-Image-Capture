import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getHealth, getProjects } from "@/lib/api-server";
import Link from "next/link";

type HomeProps = {
  searchParams: Promise<{ code?: string; next?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  if (params.code) {
    const next = params.next ?? "/";
    redirect(
      `/auth/callback?code=${encodeURIComponent(params.code)}&next=${encodeURIComponent(next)}`
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Sync profile on dashboard load
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.access_token) {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/sync-profile`, {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    }).catch(() => {});
  }

  let health = null;
  let projects: Awaited<ReturnType<typeof getProjects>> = [];
  let apiError: string | null = null;

  try {
    health = await getHealth();
    projects = await getProjects();
  } catch (e) {
    apiError = e instanceof Error ? e.message : "Failed to reach API";
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <span className="font-semibold text-emerald-400">GreenSkn</span>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/capture" className="text-emerald-400 hover:text-emerald-300">
              Smart Capture
            </Link>
            <span className="text-slate-500">{user.email}</span>
            <form action="/auth/signout" method="post">
              <button type="submit" className="text-slate-300 hover:text-white">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-2 text-slate-400">Signed in via Google</p>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold">API Health</h2>
          {health ? (
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="font-mono text-emerald-400">{health.status}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Version</dt>
                <dd className="font-mono">{health.version}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Drive configured</dt>
                <dd>{health.driveConfigured ? "Yes" : "Pending service account"}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-amber-400">API unreachable</p>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold">Projects</h2>
          {apiError ? (
            <p className="mt-4 rounded-lg bg-amber-950/50 p-4 text-sm text-amber-200">{apiError}</p>
          ) : projects.length === 0 ? (
            <p className="mt-4 text-slate-400">No projects assigned.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.map((p) => (
                <li key={p.uuid} className="rounded-xl border border-slate-800 p-4">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-sm text-slate-400">
                    {p.fruitType} · {p.status}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
