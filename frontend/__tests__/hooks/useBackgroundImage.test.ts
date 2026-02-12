import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBackgroundImage } from '@/hooks/useBackgroundImage';

describe('useBackgroundImage', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });

    const mockImg = {
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      src: '',
    };
    vi.stubGlobal('Image', vi.fn().mockImplementation(() => {
      // 即座にonloadを呼ぶ
      setTimeout(() => mockImg.onload?.(), 0);
      return mockImg;
    }));
  });

  it('初期状態はnull', () => {
    const { result } = renderHook(() => useBackgroundImage());
    expect(result.current.backgroundImage).toBeNull();
    expect(result.current.backgroundUrl).toBeNull();
  });

  it('setBackgroundFileでURLが設定される', () => {
    const { result } = renderHook(() => useBackgroundImage());
    const file = new File(['bg'], 'bg.jpg', { type: 'image/jpeg' });

    act(() => {
      result.current.setBackgroundFile(file);
    });

    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(result.current.backgroundUrl).toBe('blob:mock-url');
  });

  it('removeBackgroundでクリーンアップされる', () => {
    const { result } = renderHook(() => useBackgroundImage());
    const file = new File(['bg'], 'bg.jpg', { type: 'image/jpeg' });

    act(() => {
      result.current.setBackgroundFile(file);
    });

    act(() => {
      result.current.removeBackground();
    });

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    expect(result.current.backgroundUrl).toBeNull();
    expect(result.current.backgroundImage).toBeNull();
  });
});
