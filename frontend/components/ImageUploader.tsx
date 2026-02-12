'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { UploadedFile } from '@/types';
import { UPLOAD_CONSTRAINTS } from '@/types';

interface ImageUploaderProps {
  files: UploadedFile[];
  onFilesAdded: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  multiple: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function validateFile(file: File): string | null {
  const { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE } = UPLOAD_CONSTRAINTS;
  if (!ACCEPTED_MIME_TYPES.includes(file.type as typeof ACCEPTED_MIME_TYPES[number])) {
    return `${file.name}: 対応していないファイル形式です（JPEG, PNG, WebPのみ）`;
  }
  if (file.size > MAX_FILE_SIZE) {
    return `${file.name}: ファイルサイズが上限（20MB）を超えています`;
  }
  return null;
}

function validateFiles(files: File[]): File[] {
  const valid: File[] = [];
  for (const file of files) {
    const error = validateFile(file);
    if (error) {
      toast.error(error);
    } else {
      valid.push(file);
    }
  }
  return valid;
}

export function ImageUploader({ files, onFilesAdded, onRemoveFile, multiple }: ImageUploaderProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (rawFiles: File[]) => {
      const valid = validateFiles(rawFiles);
      if (valid.length > 0) {
        onFilesAdded(valid);
      }
    },
    [onFilesAdded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleFiles(Array.from(e.dataTransfer.files));
    },
    [handleFiles]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(Array.from(e.target.files || []));
      e.target.value = '';
    },
    [handleFiles]
  );

  return (
    <div data-testid="image-uploader" className="bg-white rounded-xl border border-gray-200 p-4 lg:p-6">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">
        画像アップロード
        {multiple && <span className="ml-2 text-gray-400 font-normal">（複数選択可）</span>}
      </h2>

      <div
        data-testid="upload-dropzone"
        className={`drop-zone p-4 lg:p-8 text-center ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="画像をアップロード"
      >
        <input
          ref={inputRef}
          type="file"
          accept={UPLOAD_CONSTRAINTS.ACCEPTED_EXTENSIONS.join(',')}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
          data-testid="file-input"
        />
        <div className="text-4xl mb-3">📁</div>
        <p className="text-sm text-gray-600">ここに画像をドラッグ&ドロップ</p>
        <p className="text-xs text-gray-400 mt-1">またはクリックして選択（JPG, PNG, WebP / 20MBまで）</p>
      </div>

      {files.length > 0 && (
        <div className="mt-4">
          <span className="text-xs text-gray-500">{files.length}枚の画像</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-2">
            {files.map((f) => (
              <div key={f.id} className="relative group">
                <Image
                  src={f.preview}
                  alt={f.file.name}
                  width={200}
                  height={200}
                  className="w-full aspect-square object-cover rounded-lg border border-gray-200"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); onRemoveFile(f.id); }}
                  aria-label={`${f.file.name}を削除`}
                >
                  ×
                </Button>
                <p className="text-[10px] text-gray-400 mt-1 truncate">{f.file.name}</p>
                <p className="text-[10px] text-gray-300">{formatFileSize(f.file.size)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
