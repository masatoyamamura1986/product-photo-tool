'use client';

import { useState, useCallback, useEffect } from 'react';

interface UseBackgroundImageReturn {
  backgroundImage: HTMLImageElement | null;
  backgroundUrl: string | null;
  setBackgroundFile: (file: File) => void;
  removeBackground: () => void;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('背景画像の読み込みに失敗しました'));
    img.src = url;
  });
}

export function useBackgroundImage(): UseBackgroundImageReturn {
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);

  const cleanup = useCallback(() => {
    if (backgroundUrl) {
      URL.revokeObjectURL(backgroundUrl);
    }
    setBackgroundUrl(null);
    setBackgroundImage(null);
  }, [backgroundUrl]);

  const setBackgroundFile = useCallback(
    (file: File) => {
      cleanup();
      const url = URL.createObjectURL(file);
      setBackgroundUrl(url);

      loadImage(url)
        .then(setBackgroundImage)
        .catch(() => {
          URL.revokeObjectURL(url);
          setBackgroundUrl(null);
        });
    },
    [cleanup]
  );

  const removeBackground = useCallback(() => {
    cleanup();
  }, [cleanup]);

  // コンポーネントアンマウント時にクリーンアップ
  useEffect(() => {
    return () => {
      if (backgroundUrl) {
        URL.revokeObjectURL(backgroundUrl);
      }
    };
  }, [backgroundUrl]);

  return { backgroundImage, backgroundUrl, setBackgroundFile, removeBackground };
}
