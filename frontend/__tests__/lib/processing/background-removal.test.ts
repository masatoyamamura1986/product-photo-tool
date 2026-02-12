import { describe, it, expect, vi, beforeEach } from 'vitest';
import { removeProductBackground } from '@/lib/processing/background-removal';

vi.mock('@imgly/background-removal', () => ({
  removeBackground: vi.fn(),
}));

import { removeBackground } from '@imgly/background-removal';
const mockRemoveBackground = vi.mocked(removeBackground);

describe('removeProductBackground', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('正常系: Blob入力で透過Blobを返す', async () => {
    const inputBlob = new Blob(['test'], { type: 'image/png' });
    const outputBlob = new Blob(['result'], { type: 'image/png' });
    mockRemoveBackground.mockResolvedValue(outputBlob);

    const result = await removeProductBackground(inputBlob);

    expect(result).toBe(outputBlob);
    expect(mockRemoveBackground).toHaveBeenCalledWith(inputBlob);
  });

  it('エラー系: 空のBlobでエラー', async () => {
    const emptyBlob = new Blob([], { type: 'image/png' });

    await expect(removeProductBackground(emptyBlob)).rejects.toThrow('入力画像が空です');
    expect(mockRemoveBackground).not.toHaveBeenCalled();
  });

  it('エラー系: @imglyがエラーを投げた場合', async () => {
    const inputBlob = new Blob(['test'], { type: 'image/png' });
    mockRemoveBackground.mockRejectedValue(new Error('WebGL not supported'));

    await expect(removeProductBackground(inputBlob)).rejects.toThrow(
      '背景除去に失敗しました: WebGL not supported'
    );
  });

  it('エラー系: 非Errorオブジェクトのエラー', async () => {
    const inputBlob = new Blob(['test'], { type: 'image/png' });
    mockRemoveBackground.mockRejectedValue('unknown error');

    await expect(removeProductBackground(inputBlob)).rejects.toThrow(
      '背景除去に失敗しました: unknown error'
    );
  });
});
