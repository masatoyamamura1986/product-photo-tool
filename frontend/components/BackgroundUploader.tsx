'use client';

import { useCallback, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { UPLOAD_CONSTRAINTS } from '@/types';

interface BackgroundUploaderProps {
  backgroundUrl: string | null;
  onBackgroundChange: (file: File) => void;
  onBackgroundRemove: () => void;
}

export function BackgroundUploader({
  backgroundUrl,
  onBackgroundChange,
  onBackgroundRemove,
}: BackgroundUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const { ACCEPTED_MIME_TYPES } = UPLOAD_CONSTRAINTS;
      if (!ACCEPTED_MIME_TYPES.includes(file.type as typeof ACCEPTED_MIME_TYPES[number])) {
        toast.error('対応していないファイル形式です（JPEG, PNG, WebPのみ）');
        return;
      }

      onBackgroundChange(file);
      e.target.value = '';
    },
    [onBackgroundChange]
  );

  return (
    <div data-testid="background-uploader">
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_CONSTRAINTS.ACCEPTED_EXTENSIONS.join(',')}
        onChange={handleChange}
        className="hidden"
        data-testid="bg-file-input"
      />

      {backgroundUrl ? (
        <div className="space-y-2">
          <Image
            src={backgroundUrl}
            alt="背景画像"
            width={400}
            height={225}
            className="w-full aspect-video object-cover rounded-lg border border-gray-200"
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => inputRef.current?.click()}
            >
              変更
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="flex-1"
              onClick={onBackgroundRemove}
            >
              削除
            </Button>
          </div>
        </div>
      ) : (
        <button
          className="drop-zone w-full p-4 text-center"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <div className="text-2xl mb-1">🖼️</div>
          <p className="text-xs text-gray-500">背景画像を選択</p>
        </button>
      )}
    </div>
  );
}
