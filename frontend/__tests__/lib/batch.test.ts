import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processBatch } from '@/lib/batch';
import type { ProcessingOptions } from '@/types';

vi.mock('@/lib/processing/pipeline', () => ({
  processImage: vi.fn(),
}));

vi.mock('@/lib/zip', () => ({
  generateZip: vi.fn().mockResolvedValue(new Blob(['zip'], { type: 'application/zip' })),
}));

import { processImage } from '@/lib/processing/pipeline';
import { generateZip } from '@/lib/zip';

const mockProcessImage = vi.mocked(processImage);
const mockGenerateZip = vi.mocked(generateZip);

describe('processBatch', () => {
  const mockBgImage = {} as HTMLImageElement;
  const options: ProcessingOptions = {
    reflectionEnabled: false,
    outputWidth: null,
    outputHeight: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('正常系: 全ファイル処理成功', async () => {
    const files = [
      new File(['img1'], 'photo1.jpg', { type: 'image/jpeg' }),
      new File(['img2'], 'photo2.jpg', { type: 'image/jpeg' }),
    ];

    mockProcessImage.mockResolvedValue(new Blob(['result'], { type: 'image/jpeg' }));

    const onProgress = vi.fn();
    const result = await processBatch(files, mockBgImage, options, onProgress);

    expect(result.completed).toBe(2);
    expect(result.failed).toBe(0);
    expect(result.status).toBe('completed');
    expect(result.zipBlob).toBeInstanceOf(Blob);
    expect(mockGenerateZip).toHaveBeenCalledTimes(1);
    // 進捗コールバック: 2回(各処理) + 1回(最終)
    expect(onProgress).toHaveBeenCalledTimes(3);
  });

  it('エラー時はスキップして継続', async () => {
    const files = [
      new File(['img1'], 'photo1.jpg', { type: 'image/jpeg' }),
      new File(['img2'], 'photo2.jpg', { type: 'image/jpeg' }),
      new File(['img3'], 'photo3.jpg', { type: 'image/jpeg' }),
    ];

    mockProcessImage
      .mockResolvedValueOnce(new Blob(['result1']))
      .mockRejectedValueOnce(new Error('処理失敗'))
      .mockResolvedValueOnce(new Blob(['result3']));

    const onProgress = vi.fn();
    const result = await processBatch(files, mockBgImage, options, onProgress);

    expect(result.completed).toBe(2);
    expect(result.failed).toBe(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].file).toBe('photo2.jpg');
    expect(result.errors[0].error).toBe('処理失敗');
    expect(result.status).toBe('completed');
  });

  it('全ファイル失敗時はZIPを生成しない', async () => {
    const files = [new File(['img1'], 'photo1.jpg', { type: 'image/jpeg' })];
    mockProcessImage.mockRejectedValue(new Error('error'));

    const onProgress = vi.fn();
    const result = await processBatch(files, mockBgImage, options, onProgress);

    expect(result.completed).toBe(0);
    expect(result.failed).toBe(1);
    expect(result.zipBlob).toBeNull();
    expect(mockGenerateZip).not.toHaveBeenCalled();
  });
});
