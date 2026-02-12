import type { ProcessingOptions } from '@/types';
import { removeProductBackground } from './background-removal';
import { composeOnBackground } from './compose';
import { drawReflection } from './reflection';
import { resizeAndExport } from './resize';

function determineOutputSize(
  backgroundImage: HTMLImageElement,
  options: ProcessingOptions
): { width: number; height: number } {
  const width = options.outputWidth ?? backgroundImage.naturalWidth;
  const height = options.outputHeight ?? backgroundImage.naturalHeight;
  return { width, height };
}

export async function processImage(
  productBlob: Blob,
  backgroundImage: HTMLImageElement,
  options: ProcessingOptions
): Promise<Blob> {
  // 1. 背景除去
  const transparentBlob = await removeProductBackground(productBlob);

  // 2. 出力サイズ決定
  const { width, height } = determineOutputSize(backgroundImage, options);

  // 3. 背景合成
  const { productBounds, canvas } = await composeOnBackground(
    transparentBlob,
    backgroundImage,
    width,
    height
  );

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2Dコンテキストの取得に失敗しました');
  }

  // 4. リフレクション（ON の場合）
  if (options.reflectionEnabled) {
    drawReflection(ctx, canvas, productBounds, height);
  }

  // 5. リサイズ + JPG出力
  return resizeAndExport(canvas, options.outputWidth, options.outputHeight);
}
