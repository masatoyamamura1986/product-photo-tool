import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useProcessing } from '@/hooks/useProcessing';

vi.mock('@/lib/processing/pipeline', () => ({
  processImage: vi.fn(),
}));

import { processImage } from '@/lib/processing/pipeline';
const mockProcessImage = vi.mocked(processImage);

describe('useProcessing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:result-url'),
      revokeObjectURL: vi.fn(),
    });
    vi.stubGlobal('performance', {
      now: vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(1500),
    });
  });

  it('初期状態', () => {
    const { result } = renderHook(() => useProcessing());
    expect(result.current.processing).toBe(false);
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('正常系: 処理成功', async () => {
    const outputBlob = new Blob(['result'], { type: 'image/jpeg' });
    mockProcessImage.mockResolvedValue(outputBlob);

    const { result } = renderHook(() => useProcessing());
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(mockFile, mockBg, options);
    });

    expect(result.current.processing).toBe(false);
    expect(result.current.result).not.toBeNull();
    expect(result.current.result?.url).toBe('blob:result-url');
    expect(result.current.result?.blob).toBe(outputBlob);
  });

  it('エラー系: 処理失敗', async () => {
    mockProcessImage.mockRejectedValue(new Error('処理失敗'));

    const { result } = renderHook(() => useProcessing());
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(mockFile, mockBg, options);
    });

    expect(result.current.processing).toBe(false);
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBe('処理失敗');
  });

  it('clearResultでリセット', async () => {
    const outputBlob = new Blob(['result'], { type: 'image/jpeg' });
    mockProcessImage.mockResolvedValue(outputBlob);

    const { result } = renderHook(() => useProcessing());
    const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const mockBg = {} as HTMLImageElement;
    const options = { reflectionEnabled: false, outputWidth: null, outputHeight: null };

    await act(async () => {
      await result.current.execute(mockFile, mockBg, options);
    });

    act(() => {
      result.current.clearResult();
    });

    expect(result.current.result).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:result-url');
  });
});
