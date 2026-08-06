"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const ERROR_MESSAGES: Record<string, string> = {
  auth: "Sign-in failed. Please try again.",
  pkce: "Sign-in session expired or opened in a different browser. Please try again.",
};

function LoginForm() {
  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error");
  const oauthCode = searchParams.get("code");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (oauthCode) {
      const next = searchParams.get("next") || "/";
      window.location.href = `/auth/callback?code=${encodeURIComponent(oauthCode)}&next=${encodeURIComponent(next)}`;
      return;
    }

    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        window.location.href = "/";
      }
    });
  }, [oauthCode, searchParams]);

  const handleGoogleSignIn = () => {
    setLoading(true);
    const next = searchParams.get("next");
    const target = next
      ? `/auth/google?next=${encodeURIComponent(next)}`
      : "/auth/google";
    window.location.href = target;
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">GreenSkn</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Sign in with Google</h1>
        <p className="mt-2 text-sm text-slate-400">Use any Google account to continue.</p>

        {errorKey && ERROR_MESSAGES[errorKey] && (
          <p className="mt-4 rounded-lg bg-red-950/50 p-3 text-sm text-red-200">
            {ERROR_MESSAGES[errorKey]}
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60"
        >
          {loading ? "Redirecting…" : "Continue with Google"}
        </button>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <LoginForm />
    </Suspense>
  );
}
