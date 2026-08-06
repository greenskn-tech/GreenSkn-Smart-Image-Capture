export type UserRole = 'research_associate' | 'project_lead' | 'administrator';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  assignedProjectIds: string[];
}

export interface FruitProject {
  id: string;
  name: string;
  fruitType: 'Apple' | 'Mango' | 'Banana' | 'Avocado';
  status: 'Active' | 'Completed' | 'Archived';
  description: string;
  activeTrialsCount: number;
  driveFolderUrl: string;
  imageCount: number;
}

export interface Trial {
  id: string;
  projectId: string;
  name: string;
  code: string; // e.g. "EXP001"
  currentObservationDay: number;
  totalObservationDays: number;
  status: 'Active' | 'Completed' | 'Upcoming';
}

export interface Formulation {
  id: string;
  trialId: string;
  code: string; // e.g. "F001", "F002", "F003"
  name: string; // e.g. "GreenSkn Formula", "Wax Coating", "Control"
  description: string;
  chemicalType: string;
}

export interface SurfaceDefect {
  type: string;
  severity: 'None' | 'Low' | 'Medium' | 'High';
  coveragePct: number;
}

export interface AIAnalysisResult {
  freshnessScore: number;
  firmnessEstimate: string;
  colorIndex: string;
  surfaceDefects: SurfaceDefect[];
  shelfLifeEstDays: number;
  observationSummary: string;
  aiConfidence: number;
  isSimulated?: boolean;
}

export interface CapturedImage {
  id: string;
  googleDriveFileId: string;
  driveUrl: string;
  driveFolderPath: string;
  projectId: string;
  projectName: string;
  trialId: string;
  trialCode: string;
  trialName: string;
  formulationId: string;
  formulationCode: string;
  formulationName: string;
  fruitType: string;
  observationDay: number;
  sequenceNo: number;
  fileName: string;
  capturedBy: string;
  capturedByName: string;
  capturedAt: string;
  uploadedAt: string;
  originalSizeKb: number;
  optimizedSizeKb: number;
  width: number;
  height: number;
  qualityJpeg: number;
  compressionRatioPct: number;
  thumbnailBase64: string;
  fullBase64: string;
  status: 'completed' | 'pending' | 'uploading' | 'failed';
  aiAnalysis?: AIAnalysisResult;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: 'Login' | 'Image Capture' | 'Image Optimization' | 'Google Drive Upload' | 'Metadata Update' | 'Download' | 'AI Analysis';
  details: string;
  status: 'Success' | 'Failure' | 'Warning';
}

export interface DriveFolderNode {
  id: string;
  name: string;
  path: string;
  type: 'folder' | 'file';
  parentId?: string;
  children?: DriveFolderNode[];
  fileData?: CapturedImage;
}
