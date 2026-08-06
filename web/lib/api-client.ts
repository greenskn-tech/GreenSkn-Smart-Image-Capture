"use client";

import { createClient } from "@/lib/supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export async function fetchApiWithAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.hint || `API error ${res.status}`);
  }
  return res.json();
}

export async function uploadImage(payload: {
  projectId: string;
  trialId: string;
  formulationId: string;
  observationDay: number;
  imageBase64: string;
  width: number;
  height: number;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
}) {
  return fetchApiWithAuth<{
    status: string;
    imageId: string;
    googleDriveId: string;
    fileName: string;
    driveUrl: string;
  }>("/api/images/upload", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
