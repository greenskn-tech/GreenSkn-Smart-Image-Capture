"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchApiWithAuth, uploadImage } from "@/lib/api-client";
import { optimizeImageFile } from "@/lib/imageOptimize";

interface Project {
  id: string;
  name: string;
  fruitType: string;
}
interface Trial {
  id: string;
  code: string;
  name: string;
}
interface Formulation {
  id: string;
  code: string;
  name: string;
}

export default function CapturePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [formulations, setFormulations] = useState<Formulation[]>([]);
  const [projectId, setProjectId] = useState("");
  const [trialId, setTrialId] = useState("");
  const [formulationId, setFormulationId] = useState("");
  const [observationDay, setObservationDay] = useState(5);
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ fileName: string; driveUrl: string } | null>(null);

  useEffect(() => {
    fetchApiWithAuth<{ projects: Project[] }>("/api/projects")
      .then((d) => setProjects(d.projects))
      .catch((e) => setStatus(e.message));
  }, []);

  useEffect(() => {
    if (!projectId) return;
    setTrialId("");
    setFormulationId("");
    fetchApiWithAuth<{ trials: Trial[] }>(`/api/trials/${projectId}`)
      .then((d) => setTrials(d.trials))
      .catch((e) => setStatus(e.message));
  }, [projectId]);

  useEffect(() => {
    if (!trialId) return;
    setFormulationId("");
    fetchApiWithAuth<{ formulations: Formulation[] }>(`/api/formulations/${trialId}`)
      .then((d) => setFormulations(d.formulations))
      .catch((e) => setStatus(e.message));
  }, [trialId]);

  const handleFile = async (file: File) => {
    if (!projectId || !trialId || !formulationId) {
      setStatus("Select project, trial, and formulation first");
      return;
    }

    setUploading(true);
    setStatus("Optimizing image…");
    setResult(null);

    try {
      const optimized = await optimizeImageFile(file);
      setStatus("Uploading to Google Drive…");

      const res = await uploadImage({
        projectId,
        trialId,
        formulationId,
        observationDay,
        imageBase64: optimized.fullBase64,
        width: optimized.width,
        height: optimized.height,
        originalSize: optimized.originalSizeKb * 1024,
        optimizedSize: optimized.optimizedSizeKb * 1024,
        compressionRatio: optimized.compressionRatioPct,
      });

      setResult({ fileName: res.fileName, driveUrl: res.driveUrl });
      setStatus(`Uploaded successfully (${optimized.compressionRatioPct}% compression)`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="font-semibold text-emerald-400">
            ← GreenSkn
          </Link>
          <span className="text-sm text-slate-400">Smart Capture</span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-bold">Capture & Upload</h1>
        <p className="mt-1 text-sm text-slate-400">1600×1200 JPEG · Google Drive · standardized naming</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-slate-400">Project</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              <option value="">Select…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fruitType} — {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="text-slate-400">Trial</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
              value={trialId}
              onChange={(e) => setTrialId(e.target.value)}
              disabled={!projectId}
            >
              <option value="">Select…</option>
              {trials.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} — {t.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="text-slate-400">Formulation</span>
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
              value={formulationId}
              onChange={(e) => setFormulationId(e.target.value)}
              disabled={!trialId}
            >
              <option value="">Select…</option>
              {formulations.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.code} — {f.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="text-slate-400">Observation day</span>
            <input
              type="number"
              min={1}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
              value={observationDay}
              onChange={(e) => setObservationDay(Number(e.target.value))}
            />
          </label>
        </div>

        <label className="mt-8 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/50 px-6 py-16 transition hover:border-emerald-500/50">
          <span className="text-lg font-medium">Select specimen photo</span>
          <span className="mt-1 text-sm text-slate-400">JPEG/PNG · auto-optimized to 1600×1200</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>

        {status && (
          <p
            className={`mt-4 rounded-lg p-4 text-sm ${
              result ? "bg-emerald-950/50 text-emerald-200" : "bg-slate-800 text-slate-300"
            }`}
          >
            {status}
          </p>
        )}

        {result && (
          <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm">
            <div className="font-mono text-emerald-400">{result.fileName}</div>
            <a href={result.driveUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sky-400 hover:underline">
              Open in Google Drive →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
