'use client';

import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { ImageUploader } from '@/components/ImageUploader';
import { ControlPanel } from '@/components/ControlPanel';
import { PreviewPanel } from '@/components/PreviewPanel';
import { BatchPanel } from '@/components/BatchPanel';
import { useBackgroundImage } from '@/hooks/useBackgroundImage';
import { useProcessing } from '@/hooks/useProcessing';
import { useBatch } from '@/hooks/useBatch';
import {
  DEFAULT_PROCESSING_OPTIONS,
  type ProcessingOptions,
  type UploadedFile,
} from '@/types';

type AppMode = 'single' | 'batch';

let fileIdCounter = 0;
function generateFileId(): string {
  fileIdCounter += 1;
  return `file-${Date.now()}-${fileIdCounter}`;
}

function createUploadedFile(file: File): UploadedFile {
  return {
    id: generateFileId(),
    file,
    preview: URL.createObjectURL(file),
  };
}

export default function Home() {
  const [mode, setMode] = useState<AppMode>('single');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [options, setOptions] = useState<ProcessingOptions>(DEFAULT_PROCESSING_OPTIONS);

  const { backgroundImage, backgroundUrl, setBackgroundFile, removeBackground } =
    useBackgroundImage();
  const {
    processing: singleProcessing,
    result: singleResult,
    error: singleError,
    execute: executeSingle,
    clearResult,
  } = useProcessing();
  const {
    batchProgress,
    processing: batchProcessing,
    execute: executeBatch,
    downloadZip,
    reset: resetBatch,
  } = useBatch();

  const isProcessing = singleProcessing || batchProcessing;

  // ファイル追加
  const handleFilesAdded = useCallback(
    (newFiles: File[]) => {
      const uploaded = newFiles.map(createUploadedFile);

      if (mode === 'single') {
        setFiles((prev) => {
          prev.forEach((f) => URL.revokeObjectURL(f.preview));
          return uploaded.slice(-1);
        });
        clearResult();
      } else {
        setFiles((prev) => [...prev, ...uploaded]);
        resetBatch();
      }
    },
    [mode, clearResult, resetBatch]
  );

  // ファイル削除
  const handleRemoveFile = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  // 単一処理
  const handleProcess = useCallback(async () => {
    if (files.length === 0 || !backgroundImage) return;

    await executeSingle(files[0].file, backgroundImage, options);
  }, [files, backgroundImage, options, executeSingle]);

  // バッチ処理
  const handleBatchProcess = useCallback(async () => {
    if (files.length === 0 || !backgroundImage) return;

    await executeBatch(
      files.map((f) => f.file),
      backgroundImage,
      options
    );
  }, [files, backgroundImage, options, executeBatch]);

  // モード切替
  const handleModeChange = useCallback(
    (newMode: AppMode) => {
      if (newMode === mode) return;
      setMode(newMode);
      setFiles((prev) => {
        prev.forEach((f) => URL.revokeObjectURL(f.preview));
        return [];
      });
      clearResult();
      resetBatch();
    },
    [mode, clearResult, resetBatch]
  );

  // エラー通知
  if (singleError) {
    toast.error(singleError);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ヘッダー */}
      <header className="bg-white border-b px-3 py-3 lg:px-6 lg:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base lg:text-xl font-bold text-foreground">Product Photo Retouch</h1>
            <p className="text-xs lg:text-sm text-muted-foreground">商品写真の白抜き・レタッチツール</p>
          </div>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <button
              data-testid="mode-single"
              onClick={() => handleModeChange('single')}
              className={`px-2 py-1.5 lg:px-4 lg:py-2 rounded-md text-xs lg:text-sm font-medium transition-colors ${
                mode === 'single'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              1枚ずつ処理
            </button>
            <button
              data-testid="mode-batch"
              onClick={() => handleModeChange('batch')}
              className={`px-2 py-1.5 lg:px-4 lg:py-2 rounded-md text-xs lg:text-sm font-medium transition-colors ${
                mode === 'batch'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              一括処理
            </button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-2 py-4 lg:px-6 lg:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
          {/* 左カラム: アップロード + プレビュー */}
          <div className="lg:col-span-8 space-y-4 lg:space-y-6">
            <ImageUploader
              files={files}
              onFilesAdded={handleFilesAdded}
              onRemoveFile={handleRemoveFile}
              multiple={mode === 'batch'}
            />

            {mode === 'single' && files.length > 0 && (
              <PreviewPanel
                originalUrl={files[0]?.preview}
                resultUrl={singleResult?.url ?? null}
                processing={singleProcessing}
                processingTime={singleResult?.processingTime ?? null}
              />
            )}

            {mode === 'batch' && files.length > 0 && (
              <BatchPanel batchProgress={batchProgress} onDownloadZip={downloadZip} />
            )}
          </div>

          {/* 右カラム: コントロールパネル */}
          <div className="lg:col-span-4">
            <ControlPanel
              options={options}
              onOptionsChange={setOptions}
              backgroundUrl={backgroundUrl}
              onBackgroundChange={setBackgroundFile}
              onBackgroundRemove={removeBackground}
              onProcess={handleProcess}
              onBatchProcess={handleBatchProcess}
              processing={isProcessing}
              mode={mode}
              fileCount={files.length}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
