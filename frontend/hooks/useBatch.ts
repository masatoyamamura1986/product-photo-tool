'use client';

import { useState, useCallback } from 'react';
import { processBatch } from '@/lib/batch';
import type { ProcessingOptions, BatchProgress } from '@/types';

interface UseBatchReturn {
  batchProgress: BatchProgress | null;
  processing: boolean;
  execute: (files: File[], backgroundImage: HTMLImageElement, options: ProcessingOptions) => Promise<void>;
  downloadZip: () => void;
  reset: () => void;
}

export function useBatch(): UseBatchReturn {
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(null);
  const [processing, setProcessing] = useState(false);

  const execute = useCallback(
    async (files: File[], backgroundImage: HTMLImageElement, options: ProcessingOptions) => {
      setProcessing(true);
      setBatchProgress(null);

      try {
        const result = await processBatch(files, backgroundImage, options, setBatchProgress);
        setBatchProgress(result);
      } finally {
        setProcessing(false);
      }
    },
    []
  );

  const downloadZip = useCallback(() => {
    if (!batchProgress?.zipBlob) return;

    const url = URL.createObjectURL(batchProgress.zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'processed_images.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [batchProgress]);

  const reset = useCallback(() => {
    setBatchProgress(null);
    setProcessing(false);
  }, []);

  return { batchProgress, processing, execute, downloadZip, reset };
}
