const DEFAULT_QUALITY = 0.92;
const OUTPUT_FORMAT = 'image/jpeg';

function calculateDimensions(
  srcWidth: number,
  srcHeight: number,
  targetWidth: number | null,
  targetHeight: number | null
): { width: number; height: number } {
  if (targetWidth === null && targetHeight === null) {
    return { width: srcWidth, height: srcHeight };
  }

  const aspectRatio = srcWidth / srcHeight;

  if (targetWidth !== null && targetHeight !== null) {
    const fitWidth = targetHeight * aspectRatio;
    if (fitWidth <= targetWidth) {
      return { width: Math.round(fitWidth), height: targetHeight };
    }
    return { width: targetWidth, height: Math.round(targetWidth / aspectRatio) };
  }

  if (targetWidth !== null) {
    return { width: targetWidth, height: Math.round(targetWidth / aspectRatio) };
  }

  return { width: Math.round(targetHeight! * aspectRatio), height: targetHeight! };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas to Blob 変換に失敗しました'));
        }
      },
      format,
      quality
    );
  });
}

export async function resizeAndExport(
  sourceCanvas: HTMLCanvasElement,
  outputWidth: number | null,
  outputHeight: number | null,
  quality: number = DEFAULT_QUALITY
): Promise<Blob> {
  const { width, height } = calculateDimensions(
    sourceCanvas.width,
    sourceCanvas.height,
    outputWidth,
    outputHeight
  );

  if (width === sourceCanvas.width && height === sourceCanvas.height) {
    return canvasToBlob(sourceCanvas, OUTPUT_FORMAT, quality);
  }

  const resizeCanvas = document.createElement('canvas');
  resizeCanvas.width = width;
  resizeCanvas.height = height;

  const ctx = resizeCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2Dコンテキストの取得に失敗しました');
  }

  ctx.drawImage(sourceCanvas, 0, 0, width, height);
  return canvasToBlob(resizeCanvas, OUTPUT_FORMAT, quality);
}

export { calculateDimensions };
