import { DriveFolderNode, CapturedImage, FruitProject, Trial, Formulation } from '../types';

/**
 * Constructs hierarchical Google Drive Folder tree structure according to SDD Section 39:
 * GreenSkn / {FruitName} / {Trial_Code} / {Formulation_Code}
 */
export function buildGoogleDriveFolderTree(
  projects: FruitProject[],
  trials: Trial[],
  formulations: Formulation[],
  images: CapturedImage[]
): DriveFolderNode {
  const rootNode: DriveFolderNode = {
    id: 'folder_root',
    name: 'GreenSkn Drive',
    path: 'GreenSkn',
    type: 'folder',
    children: []
  };

  projects.forEach((proj) => {
    const projFolder: DriveFolderNode = {
      id: `folder_proj_${proj.id}`,
      name: proj.fruitType,
      path: `GreenSkn/${proj.fruitType}`,
      type: 'folder',
      parentId: 'folder_root',
      children: []
    };

    const projTrials = trials.filter((t) => t.projectId === proj.id);

    projTrials.forEach((trial) => {
      const trialFolderName = `${trial.name.split(' - ')[0]} (${trial.code})`;
      const trialFolder: DriveFolderNode = {
        id: `folder_trial_${trial.id}`,
        name: trialFolderName,
        path: `GreenSkn/${proj.fruitType}/${trial.code}`,
        type: 'folder',
        parentId: projFolder.id,
        children: []
      };

      const trialForms = formulations.filter((f) => f.trialId === trial.id);

      trialForms.forEach((form) => {
        const formFolder: DriveFolderNode = {
          id: `folder_form_${form.id}`,
          name: `Formulation_${form.code} (${form.name})`,
          path: `GreenSkn/${proj.fruitType}/${trial.code}/Formulation_${form.code}`,
          type: 'folder',
          parentId: trialFolder.id,
          children: []
        };

        // Attach files inside formulation folder
        const formImages = images.filter(
          (img) =>
            img.projectId === proj.id &&
            img.trialId === trial.id &&
            img.formulationId === form.id
        );

        formImages.forEach((img) => {
          formFolder.children?.push({
            id: `file_${img.id}`,
            name: img.fileName,
            path: `${formFolder.path}/${img.fileName}`,
            type: 'file',
            parentId: formFolder.id,
            fileData: img
          });
        });

        trialFolder.children?.push(formFolder);
      });

      projFolder.children?.push(trialFolder);
    });

    rootNode.children?.push(projFolder);
  });

  return rootNode;
}

/**
 * Generates Google Drive file ID
 */
export function generateDriveFileId(fruit: string, trialCode: string, formCode: string): string {
  const randHex = Math.random().toString(36).substring(2, 10);
  return `1GDrv_${fruit.toLowerCase()}_${trialCode.toLowerCase()}_${formCode.toLowerCase()}_${randHex}`;
}

/**
 * Simulates real-time multi-stage upload progress
 */
export async function simulateGoogleDriveUpload(
  onProgress: (stageIndex: number, progressPct: number, message: string) => void
): Promise<{ fileId: string; driveUrl: string }> {
  // Stage 0: Optimization & Orientation Correction (0-25%)
  onProgress(0, 10, "Reading EXIF & correcting image orientation...");
  await new Promise((r) => setTimeout(r, 400));
  onProgress(0, 25, "Resizing to 1600x1200 (4:3) & applying JPEG 85% compression...");
  await new Promise((r) => setTimeout(r, 500));

  // Stage 1: Standardized Naming Generation (25-50%)
  onProgress(1, 35, "Reserving sequence number & generating filename...");
  await new Promise((r) => setTimeout(r, 400));
  onProgress(1, 50, "Validated filename syntax & sequence integrity");
  await new Promise((r) => setTimeout(r, 300));

  // Stage 2: Google Drive API Upload (50-80%)
  onProgress(2, 60, "Locating Google Drive target folder path...");
  await new Promise((r) => setTimeout(r, 500));
  onProgress(2, 75, "Streaming compressed image binary to Google Drive...");
  await new Promise((r) => setTimeout(r, 600));

  // Stage 3: Metadata Storage & Linkage (80-100%)
  onProgress(3, 90, "Writing research metadata & audit trail...");
  await new Promise((r) => setTimeout(r, 400));
  onProgress(3, 100, "Google Drive upload & metadata synchronization complete!");

  const fileId = `1GDrv_${Math.random().toString(36).substring(2, 12)}`;
  const driveUrl = `https://drive.google.com/file/d/${fileId}/view`;

  return { fileId, driveUrl };
}
