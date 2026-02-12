import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BackgroundUploader } from '@/components/BackgroundUploader';

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}));

describe('BackgroundUploader', () => {
  const mockOnChange = vi.fn();
  const mockOnRemove = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('背景未設定時はアップロードボタンが表示される', () => {
    render(
      <BackgroundUploader backgroundUrl={null} onBackgroundChange={mockOnChange} onBackgroundRemove={mockOnRemove} />
    );
    expect(screen.getByText('背景画像を選択')).toBeInTheDocument();
  });

  it('背景設定時はプレビューと変更・削除ボタンが表示される', () => {
    render(
      <BackgroundUploader backgroundUrl="blob:bg-url" onBackgroundChange={mockOnChange} onBackgroundRemove={mockOnRemove} />
    );
    expect(screen.getByAltText('背景画像')).toBeInTheDocument();
    expect(screen.getByText('変更')).toBeInTheDocument();
    expect(screen.getByText('削除')).toBeInTheDocument();
  });

  it('削除ボタンで onBackgroundRemove が呼ばれる', () => {
    render(
      <BackgroundUploader backgroundUrl="blob:bg-url" onBackgroundChange={mockOnChange} onBackgroundRemove={mockOnRemove} />
    );
    fireEvent.click(screen.getByText('削除'));
    expect(mockOnRemove).toHaveBeenCalled();
  });

  it('ファイル選択で onBackgroundChange が呼ばれる', () => {
    render(
      <BackgroundUploader backgroundUrl={null} onBackgroundChange={mockOnChange} onBackgroundRemove={mockOnRemove} />
    );
    const input = screen.getByTestId('bg-file-input');
    const file = new File(['bg'], 'bg.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(mockOnChange).toHaveBeenCalledWith(file);
  });
});
