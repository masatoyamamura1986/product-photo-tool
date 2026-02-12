import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { findBoundingBox, blobToImage, composeOnBackground } from '@/lib/processing/compose';

// --- Helper ---

/** ImageData 相当のオブジェクトを生成する */
function createImageData(
  width: number,
  height: number,
  opaquePixels: Array<[number, number, number?]> = []
): ImageData {
  const data = new Uint8ClampedArray(width * height * 4).fill(0);
  for (const [x, y, alpha] of opaquePixels) {
    const idx = (y * width + x) * 4;
    data[idx] = 255;     // R
    data[idx + 1] = 255; // G
    data[idx + 2] = 255; // B
    data[idx + 3] = alpha ?? 255; // A
  }
  return { data, width, height } as unknown as ImageData;
}

// --- findBoundingBox ---

describe('findBoundingBox', () => {
  it('透明でないピクセルのバウンディングボックスを返す', () => {
    const imageData = createImageData(4, 4, [
      [1, 1], [2, 1], [1, 2], [2, 2],
    ]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 1, y: 1, width: 2, height: 2 });
  });

  it('全ピクセル透明の場合は画像全体を返す', () => {
    const imageData = createImageData(4, 4);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 0, y: 0, width: 4, height: 4 });
  });

  it('alpha閾値以下のピクセルは無視する', () => {
    const imageData = createImageData(4, 4, [
      [0, 0, 5],   // alpha=5 → 閾値10以下 → 無視
      [2, 2, 255],  // alpha=255 → 検出
    ]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 2, y: 2, width: 1, height: 1 });
  });

  it('全ピクセル不透明の場合は画像全体を返す', () => {
    const width = 3;
    const height = 3;
    const allPixels: Array<[number, number]> = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        allPixels.push([x, y]);
      }
    }
    const imageData = createImageData(width, height, allPixels);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 0, y: 0, width: 3, height: 3 });
  });

  it('1px不透明ピクセルのみの場合はwidth/height=1を返す', () => {
    const imageData = createImageData(10, 10, [[5, 7]]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 5, y: 7, width: 1, height: 1 });
  });

  it('端のピクセルのみ不透明の場合は正しく検出する', () => {
    const imageData = createImageData(5, 5, [
      [0, 0],   // 左上
      [4, 4],   // 右下
    ]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 0, y: 0, width: 5, height: 5 });
  });

  it('alpha=11（閾値超え）のピクセルは検出する', () => {
    const imageData = createImageData(4, 4, [
      [1, 1, 11],
    ]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 1, y: 1, width: 1, height: 1 });
  });

  it('alpha=10（閾値ちょうど）のピクセルは無視する', () => {
    const imageData = createImageData(4, 4, [
      [1, 1, 10],
    ]);
    const bbox = findBoundingBox(imageData);
    expect(bbox).toEqual({ x: 0, y: 0, width: 4, height: 4 });
  });
});

// --- blobToImage ---

describe('blobToImage', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Blob から HTMLImageElement を生成する', async () => {
    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
    };
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => mockImg));

    const blob = new Blob(['test'], { type: 'image/png' });
    const promise = blobToImage(blob);
    mockImg.onload?.();

    const result = await promise;
    expect(result).toBe(mockImg);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('画像読み込み失敗時にエラーを reject する', async () => {
    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
    };
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => mockImg));

    const blob = new Blob(['invalid'], { type: 'image/png' });
    const promise = blobToImage(blob);
    mockImg.onerror?.();

    await expect(promise).rejects.toThrow('画像の読み込みに失敗しました');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('createObjectURL に Blob が渡される', async () => {
    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
    };
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => mockImg));

    const blob = new Blob(['test'], { type: 'image/jpeg' });
    const promise = blobToImage(blob);
    mockImg.onload?.();
    await promise;

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
  });

  it('src に objectURL が設定される', async () => {
    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
    };
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => mockImg));

    const blob = new Blob(['test'], { type: 'image/png' });
    const promise = blobToImage(blob);
    mockImg.onload?.();
    await promise;

    expect(mockImg.src).toBe('blob:mock-url');
  });
});

// --- composeOnBackground ---

describe('composeOnBackground', () => {
  /** テストごとに制御可能なフラグ */
  let mainCtxReturnsNull: boolean;
  let tempCtxReturnsNull: boolean;
  let toBlobReturnsNull: boolean;

  let mockMainCtxDrawImage: ReturnType<typeof vi.fn>;
  let canvasCallCount: number;

  beforeEach(() => {
    mainCtxReturnsNull = false;
    tempCtxReturnsNull = false;
    toBlobReturnsNull = false;
    canvasCallCount = 0;

    mockMainCtxDrawImage = vi.fn();

    const mockTempCtx = {
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue(
        createImageData(100, 100, [
          [20, 20], [80, 20], [20, 80], [80, 80],
        ])
      ),
    };

    // document.createElement をモック
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(
      (tag: string) => {
        if (tag === 'canvas') {
          canvasCallCount++;
          const canvas = originalCreateElement('canvas') as HTMLCanvasElement;

          if (canvasCallCount === 1) {
            // メインキャンバス
            if (mainCtxReturnsNull) {
              vi.spyOn(canvas, 'getContext').mockReturnValue(null);
            } else {
              const mainCtx = {
                drawImage: mockMainCtxDrawImage,
                getImageData: vi.fn(),
              };
              vi.spyOn(canvas, 'getContext').mockReturnValue(
                mainCtx as unknown as CanvasRenderingContext2D
              );
            }
            vi.spyOn(canvas, 'toBlob').mockImplementation(
              (callback: BlobCallback) => {
                if (toBlobReturnsNull) {
                  callback(null);
                } else {
                  callback(new Blob(['composed'], { type: 'image/png' }));
                }
              }
            );
          } else {
            // 一時キャンバス
            if (tempCtxReturnsNull) {
              vi.spyOn(canvas, 'getContext').mockReturnValue(null);
            } else {
              vi.spyOn(canvas, 'getContext').mockReturnValue(
                mockTempCtx as unknown as CanvasRenderingContext2D
              );
            }
          }

          return canvas;
        }
        return originalCreateElement(tag);
      }
    );

    // URL モック
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });

    // Image モック - src セット時に同期的に onload を発火（マイクロタスク）
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => {
      const img = {
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
        _src: '',
        width: 100,
        height: 100,
      };
      Object.defineProperty(img, 'src', {
        get() { return this._src; },
        set(value: string) {
          this._src = value;
          // Promise.resolve で onload をマイクロタスクとして発火
          Promise.resolve().then(() => { this.onload?.(); });
        },
      });
      return img;
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('正常に合成して結果を返す', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    const result = await composeOnBackground(productBlob, bgImg, 800, 600);

    expect(result.blob).toBeInstanceOf(Blob);
    expect(result.productBounds).toBeDefined();
    expect(result.productBounds.width).toBeGreaterThan(0);
    expect(result.productBounds.height).toBeGreaterThan(0);
    expect(result.canvas).toBeDefined();
  });

  it('横長背景で drawBackgroundCover の bgRatio > canvasRatio 分岐を通る', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    // bgRatio(2.0) > canvasRatio(1.0) → drawHeight = canvasHeight 分岐
    const bgImg = { width: 1600, height: 800 } as HTMLImageElement;

    await composeOnBackground(productBlob, bgImg, 600, 600);

    // 背景 + 商品で2回呼ばれる
    expect(mockMainCtxDrawImage).toHaveBeenCalledTimes(2);
  });

  it('縦長背景で drawBackgroundCover の bgRatio <= canvasRatio 分岐を通る', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    // bgRatio(0.5) < canvasRatio(1.33) → drawWidth = canvasWidth 分岐
    const bgImg = { width: 400, height: 800 } as HTMLImageElement;

    await composeOnBackground(productBlob, bgImg, 800, 600);

    expect(mockMainCtxDrawImage).toHaveBeenCalledTimes(2);
  });

  it('同アスペクト比の背景画像で正しく描画される', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    await composeOnBackground(productBlob, bgImg, 800, 600);

    expect(mockMainCtxDrawImage).toHaveBeenCalled();
  });

  it('outputWidth/Height がキャンバスサイズに反映される', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    const result = await composeOnBackground(productBlob, bgImg, 1200, 900);

    expect(result.canvas.width).toBe(1200);
    expect(result.canvas.height).toBe(900);
  });

  it('メインキャンバスの getContext 失敗時にエラーをスローする', async () => {
    mainCtxReturnsNull = true;

    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    await expect(
      composeOnBackground(productBlob, bgImg, 800, 600)
    ).rejects.toThrow('Canvas 2Dコンテキストの取得に失敗しました');
  });

  it('一時キャンバスの getContext 失敗時にエラーをスローする', async () => {
    tempCtxReturnsNull = true;

    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    await expect(
      composeOnBackground(productBlob, bgImg, 800, 600)
    ).rejects.toThrow('Canvas 2Dコンテキストの取得に失敗しました');
  });

  it('toBlob が null を返す場合にエラーをスローする', async () => {
    toBlobReturnsNull = true;

    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    await expect(
      composeOnBackground(productBlob, bgImg, 800, 600)
    ).rejects.toThrow('合成画像のBlob変換に失敗しました');
  });

  it('productBounds が合成キャンバスの範囲内にある', async () => {
    const productBlob = new Blob(['product'], { type: 'image/png' });
    const bgImg = { width: 800, height: 600 } as HTMLImageElement;

    const result = await composeOnBackground(productBlob, bgImg, 800, 600);

    expect(result.productBounds.x).toBeGreaterThanOrEqual(0);
    expect(result.productBounds.y).toBeGreaterThanOrEqual(0);
    expect(result.productBounds.x + result.productBounds.width).toBeLessThanOrEqual(800);
    expect(result.productBounds.y + result.productBounds.height).toBeLessThanOrEqual(600);
  });
});
