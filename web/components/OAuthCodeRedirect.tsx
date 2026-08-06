"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Client fallback when Supabase lands on /?code= before server redirect runs. */
export function OAuthCodeRedirect() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get("code");

  useEffect(() => {
    if (pathname !== "/" || !code) return;
    const next = searchParams.get("next") ?? "/";
    router.replace(
      `/auth/callback?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`
    );
  }, [code, pathname, router, searchParams]);

  if (pathname !== "/" || !code) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 text-slate-300">
      Completing sign-in…
    </div>
  );
}
