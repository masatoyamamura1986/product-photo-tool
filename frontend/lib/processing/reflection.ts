const REFLECTION_HEIGHT_RATIO = 0.3;
const REFLECTION_OPACITY = 0.2;

function createReflectionCanvas(
  sourceCanvas: HTMLCanvasElement,
  productBounds: { x: number; y: number; width: number; height: number },
  reflectionDrawHeight: number
): HTMLCanvasElement | null {
  const { x, y, width, height } = productBounds;
  const sourceHeight = height * REFLECTION_HEIGHT_RATIO;
  const sourceY = y + height - sourceHeight;

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = reflectionDrawHeight;

  const offCtx = offscreen.getContext('2d');
  if (!offCtx) return null;

  // メインCanvasの商品下部を垂直反転して描画
  offCtx.translate(0, reflectionDrawHeight);
  offCtx.scale(1, -1);
  offCtx.drawImage(
    sourceCanvas,
    x, sourceY, width, sourceHeight,
    0, 0, width, reflectionDrawHeight
  );

  // フェードアウトグラデーション（オフスクリーン内で適用）
  offCtx.setTransform(1, 0, 0, 1, 0, 0);
  const gradient = offCtx.createLinearGradient(
    0, 0, 0, reflectionDrawHeight
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 1)');
  offCtx.globalCompositeOperation = 'destination-out';
  offCtx.fillStyle = gradient;
  offCtx.fillRect(0, 0, width, reflectionDrawHeight);

  return offscreen;
}

export function drawReflection(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  productBounds: { x: number; y: number; width: number; height: number },
  canvasHeight: number
): void {
  const { y, height } = productBounds;
  const reflectionMaxHeight = height * REFLECTION_HEIGHT_RATIO;
  const reflectionY = y + height;
  const availableSpace = canvasHeight - reflectionY;
  const reflectionDrawHeight = Math.min(reflectionMaxHeight, availableSpace);

  if (reflectionDrawHeight <= 0) return;

  const offscreen = createReflectionCanvas(
    sourceCanvas, productBounds, reflectionDrawHeight
  );
  if (!offscreen) return;

  ctx.save();
  ctx.globalAlpha = REFLECTION_OPACITY;
  ctx.drawImage(offscreen, productBounds.x, reflectionY);
  ctx.restore();
}
