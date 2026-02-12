'use client';

import { useState, useCallback } from 'react';
import { processImage } from '@/lib/processing/pipeline';
import type { ProcessingOptions, ProcessingResult } from '@/types';

interface UseProcessingReturn {
  processing: boolean;
  result: ProcessingResult | null;
  error: string | null;
  execute: (productFile: File, backgroundImage: HTMLImageElement, options: ProcessingOptions) => Promise<void>;
  clearResult: () => void;
}

export function useProcessing(): UseProcessingReturn {
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearResult = useCallback(() => {
    if (result?.url) {
      URL.revokeObjectURL(result.url);
    }
    setResult(null);
    setError(null);
  }, [result]);

  const execute = useCallback(
    async (productFile: File, backgroundImage: HTMLImageElement, options: ProcessingOptions) => {
      setProcessing(true);
      setError(null);

      try {
        const start = performance.now();
        const blob = await processImage(productFile, backgroundImage, options);
        const processingTime = Math.round(performance.now() - start);
        const url = URL.createObjectURL(blob);

        // 前回の結果をクリーンアップ
        if (result?.url) {
          URL.revokeObjectURL(result.url);
        }

        setResult({ blob, url, processingTime });
      } catch (err) {
        const message = err instanceof Error ? err.message : '処理中にエラーが発生しました';
        setError(message);
      } finally {
        setProcessing(false);
      }
    },
    [result]
  );

  return { processing, result, error, execute, clearResult };
}
