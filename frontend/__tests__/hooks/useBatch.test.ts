import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBatch } from '@/hooks/useBatch';
import type { BatchProgress } from '@/types';

vi.mock('@/lib/batch', () => ({
  processBatch: vi.fn(),
}));

import { processBatch } from '@/lib/batch';
const mockProcessBatch = vi.mocked(processBatch);

describe('useBatch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:zip-url'),
      revokeObjectURL: vi.fn(),
    });
  });

  it('初期状態', () => {
    const { result } = renderHook(() => useBatch());
    expect(result.current.batchProgress).toBeNull();
    expect(result.current.processing).toBe(false);
  });

  it('正常系: バッチ処理完了', async () => {
    const finalProgress: BatchProgress = {
      total: 2, completed: 2, failed: 0, errors: [], status: 'completed',
      zipBlob: new Blob(['zip'], { type: 'application/zip' }),
    };
    mockProcessBatch.mockResolvedValue(finalProgress);

    const { result } = renderHook(() => useBatch());
    const files = [new File(['img'], 'test.jpg', { type: 'image/jpeg' })];
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(files, mockBg, options);
    });

    expect(result.current.processing).toBe(false);
    expect(result.current.batchProgress).toEqual(finalProgress);
  });

  it('resetで状態クリア', async () => {
    const finalProgress: BatchProgress = {
      total: 1, completed: 1, failed: 0, errors: [], status: 'completed',
      zipBlob: new Blob(['zip']),
    };
    mockProcessBatch.mockResolvedValue(finalProgress);

    const { result } = renderHook(() => useBatch());
    const files = [new File(['img'], 'test.jpg', { type: 'image/jpeg' })];
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(files, mockBg, options);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.batchProgress).toBeNull();
  });

  it('downloadZipでダウンロードリンク生成', async () => {
    const finalProgress: BatchProgress = {
      total: 1, completed: 1, failed: 0, errors: [], status: 'completed',
      zipBlob: new Blob(['zip']),
    };
    mockProcessBatch.mockResolvedValue(finalProgress);

    const { result } = renderHook(() => useBatch());
    const files = [new File(['img'], 'test.jpg', { type: 'image/jpeg' })];
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(files, mockBg, options);
    });

    // renderHook完了後にDOM操作をモック（renderHookのcreateRootと競合しないように）
    const mockAnchor = { href: '', download: '', click: vi.fn() };
    const originalCreateElement = document.createElement.bind(document);
    const createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'a') {
        return mockAnchor as unknown as HTMLAnchorElement;
      }
      return originalCreateElement(tagName);
    });
    const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node);
    const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation((node) => node);

    act(() => {
      result.current.downloadZip();
    });

    expect(mockAnchor.click).toHaveBeenCalled();
    expect(mockAnchor.download).toBe('processed_images.zip');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:zip-url');

    createElementSpy.mockRestore();
    appendChildSpy.mockRestore();
    removeChildSpy.mockRestore();
  });
});
