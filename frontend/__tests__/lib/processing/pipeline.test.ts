import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processImage } from '@/lib/processing/pipeline';
import type { ProcessingOptions } from '@/types';

// 各モジュールをモック
vi.mock('@/lib/processing/background-removal', () => ({
  removeProductBackground: vi.fn().mockResolvedValue(new Blob(['transparent'], { type: 'image/png' })),
}));

vi.mock('@/lib/processing/compose', () => ({
  composeOnBackground: vi.fn().mockResolvedValue({
    blob: new Blob(['composed'], { type: 'image/png' }),
    productBounds: { x: 100, y: 50, width: 200, height: 300 },
    canvas: {
      width: 800,
      height: 600,
      getContext: vi.fn().mockReturnValue({
        drawImage: vi.fn(),
      }),
    },
  }),
  blobToImage: vi.fn().mockResolvedValue({ width: 200, height: 300 } as HTMLImageElement),
}));

vi.mock('@/lib/processing/reflection', () => ({
  drawReflection: vi.fn(),
}));

vi.mock('@/lib/processing/resize', () => ({
  resizeAndExport: vi.fn().mockResolvedValue(new Blob(['result'], { type: 'image/jpeg' })),
}));

import { removeProductBackground } from '@/lib/processing/background-removal';
import { composeOnBackground } from '@/lib/processing/compose';
import { drawReflection } from '@/lib/processing/reflection';
import { resizeAndExport } from '@/lib/processing/resize';

describe('processImage', () => {
  const mockBgImage = { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement;
  const inputBlob = new Blob(['product'], { type: 'image/png' });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('正常系: 全ステップが順番に実行される（reflection OFF）', async () => {
    const options: ProcessingOptions = {
      reflectionEnabled: false,
      outputWidth: null,
      outputHeight: null,
    };

    const result = await processImage(inputBlob, mockBgImage, options);

    expect(result).toBeInstanceOf(Blob);
    expect(removeProductBackground).toHaveBeenCalledWith(inputBlob);
    expect(composeOnBackground).toHaveBeenCalled();
    expect(drawReflection).not.toHaveBeenCalled();
    expect(resizeAndExport).toHaveBeenCalled();
  });

  it('reflectionEnabled=true で drawReflection が呼ばれる', async () => {
    const options: ProcessingOptions = {
      reflectionEnabled: true,
      outputWidth: null,
      outputHeight: null,
    };

    await processImage(inputBlob, mockBgImage, options);

    expect(drawReflection).toHaveBeenCalled();
  });

  it('outputWidth/Height指定時にcomposeOnBackgroundに渡される', async () => {
    const options: ProcessingOptions = {
      reflectionEnabled: false,
      outputWidth: 400,
      outputHeight: 300,
    };

    await processImage(inputBlob, mockBgImage, options);

    expect(composeOnBackground).toHaveBeenCalledWith(
      expect.anything(),
      mockBgImage,
      400,
      300
    );
  });
});
