import { describe, it, expect, vi, beforeEach } from 'vitest';
import { drawReflection } from '@/lib/processing/reflection';

function createMockContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    createLinearGradient: vi.fn().mockReturnValue(gradient),
    fillRect: vi.fn(),
    fillStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: '',
    setTransform: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

describe('drawReflection', () => {
  let ctx: CanvasRenderingContext2D;
  let offCtx: CanvasRenderingContext2D;
  let sourceCanvas: HTMLCanvasElement;

  beforeEach(() => {
    ctx = createMockContext();
    offCtx = createMockContext();
    sourceCanvas = { width: 800, height: 600 } as HTMLCanvasElement;

    const mockOffscreen = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(offCtx),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(
      mockOffscreen as unknown as HTMLElement
    );
  });

  it('正常系: Canvasから商品下部をコピーして半透明で描画する', () => {
    const bounds = { x: 100, y: 50, width: 200, height: 300 };

    drawReflection(ctx, sourceCanvas, bounds, 600);

    // オフスクリーンCanvasで反転描画
    expect(offCtx.translate).toHaveBeenCalled();
    expect(offCtx.scale).toHaveBeenCalledWith(1, -1);
    expect(offCtx.drawImage).toHaveBeenCalled();

    // オフスクリーンでフェードアウト
    expect(offCtx.globalCompositeOperation).toBe('destination-out');

    // メインCanvasに半透明合成
    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.globalAlpha).toBe(0.2);
    expect(ctx.drawImage).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();
  });

  it('スペースがない場合は何も描画しない', () => {
    const bounds = { x: 0, y: 0, width: 200, height: 600 };

    drawReflection(ctx, sourceCanvas, bounds, 600);

    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('オフスクリーンCanvas取得失敗時は何も描画しない', () => {
    const mockOffscreen = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(null),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(
      mockOffscreen as unknown as HTMLElement
    );

    const bounds = { x: 100, y: 50, width: 200, height: 300 };

    drawReflection(ctx, sourceCanvas, bounds, 600);

    expect(ctx.save).not.toHaveBeenCalled();
  });
});
