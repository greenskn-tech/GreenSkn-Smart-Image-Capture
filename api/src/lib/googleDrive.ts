import fs from "fs";
import { google, drive_v3 } from "googleapis";
import { Readable } from "stream";

let driveClient: drive_v3.Drive | null = null;

function parseServiceAccountCredentials(): object {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON is not configured. Add the service account JSON to Cursor Secrets."
    );
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }

  return JSON.parse(fs.readFileSync(trimmed, "utf8"));
}

export function isDriveConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON && process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID);
}

export function getDriveClient(): drive_v3.Drive {
  if (driveClient) return driveClient;

  const credentials = parseServiceAccountCredentials();
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/drive"],
  });

  driveClient = google.drive({ version: "v3", auth });
  return driveClient;
}

async function findChildFolder(
  drive: drive_v3.Drive,
  parentId: string,
  name: string
): Promise<string | null> {
  const escaped = name.replace(/'/g, "\\'");
  const q = [
    `'${parentId}' in parents`,
    `name = '${escaped}'`,
    "mimeType = 'application/vnd.google-apps.folder'",
    "trashed = false",
  ].join(" and ");

  const res = await drive.files.list({
    q,
    fields: "files(id, name)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    corpora: "allDrives",
  });

  return res.data.files?.[0]?.id ?? null;
}

async function createFolder(
  drive: drive_v3.Drive,
  parentId: string,
  name: string
): Promise<string> {
  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      parents: [parentId],
    },
    fields: "id",
    supportsAllDrives: true,
  });

  if (!res.data.id) throw new Error(`Failed to create folder: ${name}`);
  return res.data.id;
}

/** Resolve or create folder path under root: Fruit / TrialCode / Formulation_Code */
export async function ensureDriveFolderPath(
  fruitType: string,
  trialCode: string,
  formulationCode: string
): Promise<{ folderId: string; folderPath: string }> {
  const rootId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;
  if (!rootId) throw new Error("GOOGLE_DRIVE_ROOT_FOLDER_ID is not configured");

  const drive = getDriveClient();
  const segments = [fruitType, trialCode, `Formulation_${formulationCode}`];
  let parentId = rootId;
  const pathParts: string[] = ["GreenSkn"];

  for (const segment of segments) {
    pathParts.push(segment);
    const existing = await findChildFolder(drive, parentId, segment);
    parentId = existing ?? (await createFolder(drive, parentId, segment));
  }

  return { folderId: parentId, folderPath: pathParts.join("/") };
}

export async function uploadImageToDrive(
  folderId: string,
  fileName: string,
  imageBuffer: Buffer,
  mimeType = "image/jpeg"
): Promise<{ fileId: string; driveUrl: string }> {
  const drive = getDriveClient();

  const res = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: Readable.from(imageBuffer),
    },
    fields: "id, webViewLink",
    supportsAllDrives: true,
  });

  const fileId = res.data.id;
  if (!fileId) throw new Error("Google Drive upload returned no file ID");

  return {
    fileId,
    driveUrl: res.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
  };
}
