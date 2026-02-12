import type { ProcessingOptions, BatchProgress, BatchError } from '@/types';
import { processImage } from '@/lib/processing/pipeline';
import { generateZip } from '@/lib/zip';
import type { ZipEntry } from '@/lib/zip';

export type BatchProgressCallback = (progress: BatchProgress) => void;

function createProgress(
  total: number,
  completed: number,
  failed: number,
  errors: BatchError[],
  zipBlob: Blob | null
): BatchProgress {
  const isCompleted = completed + failed >= total;
  return {
    total,
    completed,
    failed,
    errors,
    status: isCompleted ? 'completed' : 'processing',
    zipBlob,
  };
}

function getOutputFileName(originalName: string, index: number): string {
  const baseName = originalName.replace(/\.[^.]+$/, '');
  const paddedIndex = String(index + 1).padStart(3, '0');
  return `${paddedIndex}_${baseName}.jpg`;
}

export async function processBatch(
  files: File[],
  backgroundImage: HTMLImageElement,
  options: ProcessingOptions,
  onProgress: BatchProgressCallback
): Promise<BatchProgress> {
  const total = files.length;
  let completed = 0;
  let failed = 0;
  const errors: BatchError[] = [];
  const results: ZipEntry[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    try {
      const blob = await processImage(file, backgroundImage, options);
      const outputName = getOutputFileName(file.name, i);
      results.push({ name: outputName, blob });
      completed++;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push({ file: file.name, error: message });
      failed++;
    }

    onProgress(createProgress(total, completed, failed, errors, null));
  }

  // ZIP生成
  let zipBlob: Blob | null = null;
  if (results.length > 0) {
    zipBlob = await generateZip(results);
  }

  const finalProgress = createProgress(total, completed, failed, errors, zipBlob);
  onProgress(finalProgress);

  return finalProgress;
}
