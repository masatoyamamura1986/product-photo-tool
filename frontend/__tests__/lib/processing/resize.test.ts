import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resizeAndExport, calculateDimensions } from '@/lib/processing/resize';

describe('calculateDimensions', () => {
  it('両方nullなら元サイズ', () => {
    expect(calculateDimensions(800, 600, null, null)).toEqual({ width: 800, height: 600 });
  });

  it('幅のみ指定でアスペクト比維持', () => {
    expect(calculateDimensions(800, 600, 400, null)).toEqual({ width: 400, height: 300 });
  });

  it('高さのみ指定でアスペクト比維持', () => {
    expect(calculateDimensions(800, 600, null, 300)).toEqual({ width: 400, height: 300 });
  });

  it('両方指定でcontainフィット（幅基準）', () => {
    const result = calculateDimensions(800, 600, 200, 300);
    expect(result.width).toBe(200);
    expect(result.height).toBe(150);
  });

  it('両方指定でcontainフィット（高さ基準）', () => {
    const result = calculateDimensions(800, 600, 1000, 300);
    expect(result.width).toBe(400);
    expect(result.height).toBe(300);
  });
});

describe('resizeAndExport', () => {
  let mockCanvas: HTMLCanvasElement;
  let mockCtx: CanvasRenderingContext2D;
  let mockResizeCanvas: HTMLCanvasElement;

  beforeEach(() => {
    const resultBlob = new Blob(['jpg'], { type: 'image/jpeg' });

    mockCtx = {
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    mockResizeCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(mockCtx),
      toBlob: vi.fn().mockImplementation((cb: BlobCallback) => cb(resultBlob)),
    } as unknown as HTMLCanvasElement;

    mockCanvas = {
      width: 800,
      height: 600,
      toBlob: vi.fn().mockImplementation((cb: BlobCallback) => cb(resultBlob)),
    } as unknown as HTMLCanvasElement;

    vi.spyOn(document, 'createElement').mockReturnValue(mockResizeCanvas as unknown as HTMLElement);
  });

  it('null入力で元サイズのまま出力', async () => {
    const result = await resizeAndExport(mockCanvas, null, null);
    expect(result).toBeInstanceOf(Blob);
    expect(mockCanvas.toBlob).toHaveBeenCalled();
  });

  it('リサイズが必要な場合は新Canvasを作成', async () => {
    const result = await resizeAndExport(mockCanvas, 400, null);
    expect(result).toBeInstanceOf(Blob);
    expect(document.createElement).toHaveBeenCalledWith('canvas');
    expect(mockCtx.drawImage).toHaveBeenCalled();
  });

  it('toBlobがnullを返した場合エラー', async () => {
    mockCanvas.toBlob = vi.fn().mockImplementation((cb: BlobCallback) => cb(null));

    await expect(resizeAndExport(mockCanvas, null, null)).rejects.toThrow(
      'Canvas to Blob 変換に失敗しました'
    );
  });
});
