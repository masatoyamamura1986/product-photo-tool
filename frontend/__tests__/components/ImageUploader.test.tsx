import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImageUploader } from '@/components/ImageUploader';
import type { UploadedFile } from '@/types';

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

import { toast } from 'sonner';

describe('ImageUploader', () => {
  const mockOnFilesAdded = vi.fn();
  const mockOnRemoveFile = vi.fn();
  const defaultProps = {
    files: [] as UploadedFile[],
    onFilesAdded: mockOnFilesAdded,
    onRemoveFile: mockOnRemoveFile,
    multiple: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ドロップゾーンが表示される', () => {
    render(<ImageUploader {...defaultProps} />);
    expect(screen.getByText('ここに画像をドラッグ&ドロップ')).toBeInTheDocument();
  });

  it('ファイル選択で onFilesAdded が呼ばれる', () => {
    render(<ImageUploader {...defaultProps} />);
    const input = screen.getByTestId('file-input');
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

    fireEvent.change(input, { target: { files: [file] } });

    expect(mockOnFilesAdded).toHaveBeenCalledWith([file]);
  });

  it('非画像ファイルは拒否される', () => {
    render(<ImageUploader {...defaultProps} />);
    const input = screen.getByTestId('file-input');
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    fireEvent.change(input, { target: { files: [file] } });

    expect(mockOnFilesAdded).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalled();
  });

  it('20MB超のファイルは拒否される', () => {
    render(<ImageUploader {...defaultProps} />);
    const input = screen.getByTestId('file-input');
    const largeFile = new File(['x'.repeat(21 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });

    fireEvent.change(input, { target: { files: [largeFile] } });

    expect(mockOnFilesAdded).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalled();
  });

  it('サムネイルと削除ボタンが表示される', () => {
    const files: UploadedFile[] = [
      { id: '1', file: new File(['test'], 'photo.jpg', { type: 'image/jpeg' }), preview: 'blob:url1' },
    ];

    render(<ImageUploader {...defaultProps} files={files} />);

    expect(screen.getByText('1枚の画像')).toBeInTheDocument();
    expect(screen.getByText('photo.jpg')).toBeInTheDocument();
    expect(screen.getByLabelText('photo.jpgを削除')).toBeInTheDocument();
  });

  it('削除ボタンクリックで onRemoveFile が呼ばれる', () => {
    const files: UploadedFile[] = [
      { id: 'abc', file: new File(['test'], 'photo.jpg', { type: 'image/jpeg' }), preview: 'blob:url1' },
    ];

    render(<ImageUploader {...defaultProps} files={files} />);
    fireEvent.click(screen.getByLabelText('photo.jpgを削除'));

    expect(mockOnRemoveFile).toHaveBeenCalledWith('abc');
  });
});
