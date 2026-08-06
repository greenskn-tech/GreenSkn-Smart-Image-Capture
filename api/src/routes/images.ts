import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getSupabaseAdmin } from "../lib/supabase.js";
import { generateStandardFilename, resolveEntityUuid } from "../lib/filename.js";
import { ensureDriveFolderPath, isDriveConfigured, uploadImageToDrive } from "../lib/googleDrive.js";

export const imagesRouter = Router();

imagesRouter.use(requireAuth);

/** GET /api/images — recent uploads for authenticated user */
imagesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const supabase = getSupabaseAdmin();
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    let query = supabase
      .from("image_metadata")
      .select(
        "image_id, file_name, google_drive_file_id, google_drive_url, drive_folder_path, observation_day, upload_status, capture_timestamp, upload_timestamp, optimized_size, compression_ratio, projects(fruit_type, name), trials(code, name), formulations(code, name)"
      )
      .order("upload_timestamp", { ascending: false })
      .limit(limit);

    if (req.authUser?.role !== "administrator") {
      query = query.eq("captured_by", req.authUser!.id);
    }

    const { data, error } = await query;
    if (error) throw error;

    return res.json({ images: data ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch images";
    return res.status(500).json({ error: message });
  }
});

/** POST /api/images/upload */
imagesRouter.post("/upload", async (req: Request, res: Response) => {
  const startedAt = Date.now();

  try {
    if (!isDriveConfigured()) {
      return res.status(503).json({
        error: "Google Drive not configured",
        hint: "Set GOOGLE_SERVICE_ACCOUNT_JSON and share the root folder with the service account email",
      });
    }

    const {
      projectId,
      trialId,
      formulationId,
      observationDay,
      imageBase64,
      width,
      height,
      originalSize,
      optimizedSize,
      compressionRatio,
      captureTimestamp,
    } = req.body;

    if (!projectId || !trialId || !formulationId || !imageBase64) {
      return res.status(400).json({
        error: "projectId, trialId, formulationId, and imageBase64 are required",
      });
    }

    const supabase = getSupabaseAdmin();

    const projectUuid = await resolveEntityUuid(supabase, "projects", projectId);
    const trialUuid = await resolveEntityUuid(supabase, "trials", trialId);
    const formulationUuid = await resolveEntityUuid(supabase, "formulations", formulationId);

    if (!projectUuid || !trialUuid || !formulationUuid) {
      return res.status(404).json({ error: "Project, trial, or formulation not found" });
    }

    const [{ data: project }, { data: trial }, { data: formulation }] = await Promise.all([
      supabase.from("projects").select("fruit_type, name").eq("id", projectUuid).single(),
      supabase.from("trials").select("code, name").eq("id", trialUuid).single(),
      supabase.from("formulations").select("code, name").eq("id", formulationUuid).single(),
    ]);

    if (!project || !trial || !formulation) {
      return res.status(404).json({ error: "Metadata not found" });
    }

    const captureDate = captureTimestamp ? new Date(captureTimestamp) : new Date();
    const observationDate = captureDate.toISOString().slice(0, 10);

    const { data: sequenceNo, error: seqError } = await supabase.rpc("reserve_image_sequence", {
      p_project_id: projectUuid,
      p_trial_id: trialUuid,
      p_formulation_id: formulationUuid,
      p_observation_date: observationDate,
    });

    if (seqError) throw seqError;

    const fileName = generateStandardFilename(
      project.fruit_type,
      trial.code,
      formulation.code,
      sequenceNo as number,
      captureDate
    );

    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    const imageBuffer = Buffer.from(cleanBase64, "base64");

    const { folderId, folderPath } = await ensureDriveFolderPath(
      project.fruit_type,
      trial.code,
      formulation.code
    );

    const { fileId, driveUrl } = await uploadImageToDrive(folderId, fileName, imageBuffer);

    const { data: imageRow, error: insertError } = await supabase
      .from("image_metadata")
      .insert({
        project_id: projectUuid,
        trial_id: trialUuid,
        formulation_id: formulationUuid,
        observation_day: observationDay ?? 1,
        file_name: fileName,
        google_drive_file_id: fileId,
        google_drive_url: driveUrl,
        drive_folder_path: folderPath,
        original_size: originalSize ?? null,
        optimized_size: optimizedSize ?? imageBuffer.length,
        compression_ratio: compressionRatio ?? null,
        width: width ?? 1600,
        height: height ?? 1200,
        captured_by: req.authUser!.id,
        capture_timestamp: captureDate.toISOString(),
        upload_timestamp: new Date().toISOString(),
        upload_status: "completed",
      })
      .select("image_id")
      .single();

    if (insertError) throw insertError;

    await supabase.from("upload_history").insert({
      image_id: imageRow.image_id,
      status: "completed",
      completed_at: new Date().toISOString(),
      duration_ms: Date.now() - startedAt,
    });

    await supabase.from("audit_logs").insert({
      user_id: req.authUser!.id,
      user_name: req.authUser!.name || req.authUser!.email,
      action: "Google Drive Upload",
      details: `Uploaded ${fileName} to ${folderPath}`,
      project_id: projectUuid,
      trial_id: trialUuid,
      formulation_id: formulationUuid,
      result: "Success",
    });

    return res.json({
      status: "SUCCESS",
      imageId: imageRow.image_id,
      googleDriveId: fileId,
      fileName,
      driveUrl,
      driveFolderPath: folderPath,
      sequenceNo,
    });
  } catch (err: unknown) {
    console.error("Upload error:", err);
    const message = err instanceof Error ? err.message : "Upload failed";

    try {
      const supabase = getSupabaseAdmin();
      await supabase.from("audit_logs").insert({
        user_id: req.authUser?.id,
        user_name: req.authUser?.name || req.authUser?.email,
        action: "Google Drive Upload",
        details: message,
        result: "Failure",
      });
    } catch {
      /* ignore audit failure */
    }

    return res.status(500).json({ error: message });
  }
});
