const TARGET_WIDTH = 1600;
const TARGET_HEIGHT = 1200;
const JPEG_QUALITY = 0.85;

export interface OptimizeResult {
  fullBase64: string;
  width: number;
  height: number;
  originalSizeKb: number;
  optimizedSizeKb: number;
  compressionRatioPct: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function optimizeImageFile(file: File): Promise<OptimizeResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const canvas = document.createElement("canvas");
    canvas.width = TARGET_WIDTH;
    canvas.height = TARGET_HEIGHT;
    const ctx = canvas.getContext("2d")!;

    const scale = Math.max(TARGET_WIDTH / img.width, TARGET_HEIGHT / img.height);
    const sw = TARGET_WIDTH / scale;
    const sh = TARGET_HEIGHT / scale;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, TARGET_WIDTH, TARGET_HEIGHT);

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    const originalSizeKb = Math.round(file.size / 1024);
    const optimizedBytes = Math.round((dataUrl.length * 3) / 4);
    const optimizedSizeKb = Math.round(optimizedBytes / 1024);
    const compressionRatioPct = Math.round((1 - optimizedBytes / file.size) * 1000) / 10;

    return {
      fullBase64: dataUrl,
      width: TARGET_WIDTH,
      height: TARGET_HEIGHT,
      originalSizeKb,
      optimizedSizeKb,
      compressionRatioPct,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
