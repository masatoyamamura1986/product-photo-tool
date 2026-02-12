const PRODUCT_AREA_RATIO = 0.8;
const ALPHA_THRESHOLD = 10;

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('画像の読み込みに失敗しました'));
    };
    img.src = url;
  });
}

export function findBoundingBox(imageData: ImageData): BoundingBox {
  const { data, width, height } = imageData;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > ALPHA_THRESHOLD) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width, height };
  }

  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function drawBackgroundCover(
  ctx: CanvasRenderingContext2D,
  bg: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
): void {
  const bgRatio = bg.width / bg.height;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth: number;
  let drawHeight: number;
  let offsetX: number;
  let offsetY: number;

  if (bgRatio > canvasRatio) {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * bgRatio;
    offsetX = (canvasWidth - drawWidth) / 2;
    offsetY = 0;
  } else {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / bgRatio;
    offsetX = 0;
    offsetY = (canvasHeight - drawHeight) / 2;
  }

  ctx.drawImage(bg, offsetX, offsetY, drawWidth, drawHeight);
}

export async function composeOnBackground(
  productBlob: Blob,
  backgroundImage: HTMLImageElement,
  outputWidth: number,
  outputHeight: number
): Promise<{ blob: Blob; productBounds: BoundingBox; canvas: HTMLCanvasElement }> {
  const productImg = await blobToImage(productBlob);

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2Dコンテキストの取得に失敗しました');
  }

  // 背景描画
  drawBackgroundCover(ctx, backgroundImage, outputWidth, outputHeight);

  // 商品のバウンディングボックス検出
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = productImg.width;
  tempCanvas.height = productImg.height;
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) {
    throw new Error('Canvas 2Dコンテキストの取得に失敗しました');
  }
  tempCtx.drawImage(productImg, 0, 0);
  const imageData = tempCtx.getImageData(0, 0, productImg.width, productImg.height);
  const bbox = findBoundingBox(imageData);

  // 商品をcanvasの80%領域に収まるようにスケール
  const maxWidth = outputWidth * PRODUCT_AREA_RATIO;
  const maxHeight = outputHeight * PRODUCT_AREA_RATIO;
  const scale = Math.min(maxWidth / bbox.width, maxHeight / bbox.height, 1);

  const scaledWidth = productImg.width * scale;
  const scaledHeight = productImg.height * scale;

  // バウンディングボックス中心をcanvas中心に配置
  const bboxCenterX = (bbox.x + bbox.width / 2) * scale;
  const bboxCenterY = (bbox.y + bbox.height / 2) * scale;
  const drawX = outputWidth / 2 - bboxCenterX;
  const drawY = outputHeight / 2 - bboxCenterY;

  ctx.drawImage(productImg, drawX, drawY, scaledWidth, scaledHeight);

  // 実際の描画位置でのバウンディングボックス
  const productBounds: BoundingBox = {
    x: drawX + bbox.x * scale,
    y: drawY + bbox.y * scale,
    width: bbox.width * scale,
    height: bbox.height * scale,
  };

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve({ blob, productBounds, canvas });
        } else {
          reject(new Error('合成画像のBlob変換に失敗しました'));
        }
      },
      'image/png'
    );
  });
}
