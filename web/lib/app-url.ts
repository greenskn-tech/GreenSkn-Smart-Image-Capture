import type { NextRequest } from "next/server";

/** Build an absolute app URL using the request Host header (avoids 0.0.0.0 origin). */
export function appUrl(request: NextRequest | Request, path: string): string {
  const headers = request.headers;
  const host = headers.get("x-forwarded-host") ?? headers.get("host") ?? "localhost:3001";
  const proto =
    headers.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${proto}://${host}${normalizedPath}`;
}
