import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateZip } from '@/lib/zip';

vi.mock('jszip', () => {
  const mockZip = {
    file: vi.fn(),
    generateAsync: vi.fn().mockResolvedValue(new Blob(['zip'], { type: 'application/zip' })),
  };
  return {
    default: vi.fn().mockImplementation(() => mockZip),
  };
});

import JSZip from 'jszip';

describe('generateZip', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('正常系: ファイルをZIPに追加して生成', async () => {
    const files = [
      { name: 'image1.jpg', blob: new Blob(['img1'], { type: 'image/jpeg' }) },
      { name: 'image2.jpg', blob: new Blob(['img2'], { type: 'image/jpeg' }) },
    ];

    const result = await generateZip(files);

    expect(result).toBeInstanceOf(Blob);
    const zipInstance = (JSZip as unknown as ReturnType<typeof vi.fn>).mock.results[0].value;
    expect(zipInstance.file).toHaveBeenCalledTimes(2);
    expect(zipInstance.file).toHaveBeenCalledWith('image1.jpg', files[0].blob);
    expect(zipInstance.file).toHaveBeenCalledWith('image2.jpg', files[1].blob);
    expect(zipInstance.generateAsync).toHaveBeenCalledWith({
      type: 'blob',
      compression: 'DEFLATE',
    });
  });

  it('エラー系: 空配列でエラー', async () => {
    await expect(generateZip([])).rejects.toThrow('ZIPに追加するファイルがありません');
  });
});
