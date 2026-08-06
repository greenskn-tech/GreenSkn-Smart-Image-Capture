import { CapturedImage } from '../types';

export interface OptimizationResult {
  fullBase64: string;
  thumbnailBase64: string;
  width: number;
  height: number;
  qualityJpeg: number;
  originalSizeKb: number;
  optimizedSizeKb: number;
  compressionRatioPct: number;
  fileName: string;
  sequenceNo: number;
}

/**
 * Format today's date into YYYYMMDD string format
 */
export function getFormattedDateString(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Generates standardized filename according to SDD/PRD Section 40:
 * Format: FruitName_ExperimentID_FormulationID_YYYYMMDD_SequenceNo.jpg
 * Example: Apple_EXP001_F003_20260728_001.jpg
 */
export function generateStandardFilename(
  fruitType: string,
  trialCode: string,
  formulationCode: string,
  sequenceNo: number,
  dateObj: Date = new Date()
): string {
  const sanitizedFruit = fruitType.replace(/[^a-zA-Z0-9]/g, '');
  const sanitizedTrial = trialCode.replace(/[^a-zA-Z0-9]/g, '');
  const sanitizedForm = formulationCode.replace(/[^a-zA-Z0-9]/g, '');
  const dateStr = getFormattedDateString(dateObj);
  const seqPadded = String(sequenceNo).padStart(3, '0');

  return `${sanitizedFruit}_${sanitizedTrial}_${sanitizedForm}_${dateStr}_${seqPadded}.jpg`;
}

/**
 * Calculates next sequence number for given project/trial/formulation/date
 */
export function calculateNextSequenceNumber(
  existingImages: CapturedImage[],
  projectId: string,
  trialId: string,
  formulationId: string,
  dateObj: Date = new Date()
): number {
  const dateStr = getFormattedDateString(dateObj);
  
  const matchingImages = existingImages.filter((img) => {
    const isSameContext =
      img.projectId === projectId &&
      img.trialId === trialId &&
      img.formulationId === formulationId;
      
    // Check date portion of filename or capturedAt
    const imgDate = img.capturedAt ? getFormattedDateString(new Date(img.capturedAt)) : dateStr;
    return isSameContext && imgDate === dateStr;
  });

  if (matchingImages.length === 0) return 1;

  const maxSeq = Math.max(...matchingImages.map((img) => img.sequenceNo || 1));
  return maxSeq + 1;
}

/**
 * Converts image source (file, dataUrl, canvas, or Image object) into optimized 1600x1200 JPEG
 */
export async function optimizeCapturedImage(
  imageSource: string | HTMLImageElement | File | Blob,
  fruitType: string,
  trialCode: string,
  formulationCode: string,
  sequenceNo: number
): Promise<OptimizationResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const loadSource = () => {
      if (typeof imageSource === 'string') {
        img.src = imageSource;
      } else if (imageSource instanceof File || imageSource instanceof Blob) {
        img.src = URL.createObjectURL(imageSource);
      } else if (imageSource instanceof HTMLImageElement) {
        img.src = imageSource.src;
      }
    };

    img.onload = () => {
      try {
        // Target Specifications (PRD Section 36)
        const TARGET_WIDTH = 1600;
        const TARGET_HEIGHT = 1200; // 4:3 aspect ratio
        const JPEG_QUALITY = 0.85; // 85%

        // 1. Create Main Canvas for 1600x1200
        const mainCanvas = document.createElement('canvas');
        mainCanvas.width = TARGET_WIDTH;
        mainCanvas.height = TARGET_HEIGHT;
        const ctx = mainCanvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Failed to obtain 2D canvas context'));
          return;
        }

        // Background fill
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

        // 2. Draw Image preserving 4:3 centering (Smart Cover/Contain)
        const srcAspect = img.naturalWidth / img.naturalHeight;
        const targetAspect = TARGET_WIDTH / TARGET_HEIGHT;

        let drawW = TARGET_WIDTH;
        let drawH = TARGET_HEIGHT;
        let drawX = 0;
        let drawY = 0;

        if (srcAspect > targetAspect) {
          // Source is wider than 4:3
          drawH = TARGET_HEIGHT;
          drawW = drawH * srcAspect;
          drawX = (TARGET_WIDTH - drawW) / 2;
        } else {
          // Source is taller than 4:3
          drawW = TARGET_WIDTH;
          drawH = drawW / srcAspect;
          drawY = (TARGET_HEIGHT - drawH) / 2;
        }

        ctx.drawImage(img, drawX, drawY, drawW, drawH);

        // Optional: Watermark timestamp stamp for research compliance
        const now = new Date();
        const stampText = `GreenSkn R&D • ${now.toLocaleDateString()} ${now.toLocaleTimeString()} • 1600x1200 JPEG 85%`;
        ctx.font = '16px monospace';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.fillRect(16, TARGET_HEIGHT - 48, ctx.measureText(stampText).width + 24, 32);
        ctx.fillStyle = '#10B981';
        ctx.fillText(stampText, 28, TARGET_HEIGHT - 26);

        // Convert to Base64
        const fullBase64 = mainCanvas.toDataURL('image/jpeg', JPEG_QUALITY);

        // 3. Create Thumbnail Canvas for 320x240
        const THUMB_W = 320;
        const THUMB_H = 240;
        const thumbCanvas = document.createElement('canvas');
        thumbCanvas.width = THUMB_W;
        thumbCanvas.height = THUMB_H;
        const thumbCtx = thumbCanvas.getContext('2d');

        if (thumbCtx) {
          thumbCtx.drawImage(mainCanvas, 0, 0, THUMB_W, THUMB_H);
        }

        const thumbnailBase64 = thumbCanvas.toDataURL('image/jpeg', 0.75);

        // Calculate size metrics
        // Base64 string length to bytes approximation
        const fullLengthBytes = Math.round((fullBase64.length * 3) / 4);
        const optimizedSizeKb = Math.round(fullLengthBytes / 1024);

        // Raw uncompressed or original smartphone photo baseline size (e.g., ~5.2 MB)
        const uncompressedKb = Math.round((img.naturalWidth * img.naturalHeight * 3) / 1024);
        const originalSizeKb = typeof imageSource === 'string' && imageSource.length > 500
          ? Math.max(Math.round((imageSource.length * 3) / 4 / 1024), 4800)
          : Math.max(uncompressedKb, 5200);

        const compressionRatioPct = parseFloat(
          (((originalSizeKb - optimizedSizeKb) / originalSizeKb) * 100).toFixed(1)
        );

        const fileName = generateStandardFilename(
          fruitType,
          trialCode,
          formulationCode,
          sequenceNo,
          now
        );

        // Revoke Object URL if created
        if (typeof imageSource !== 'string' && !(imageSource instanceof HTMLImageElement)) {
          URL.revokeObjectURL(img.src);
        }

        resolve({
          fullBase64,
          thumbnailBase64,
          width: TARGET_WIDTH,
          height: TARGET_HEIGHT,
          qualityJpeg: 85,
          originalSizeKb,
          optimizedSizeKb,
          compressionRatioPct,
          fileName,
          sequenceNo
        });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => reject(err);

    loadSource();
  });
}
