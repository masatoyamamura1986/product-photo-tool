import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BatchPanel } from '@/components/BatchPanel';
import type { BatchProgress } from '@/types';

describe('BatchPanel', () => {
  it('progress null時は説明テキスト表示', () => {
    render(<BatchPanel batchProgress={null} onDownloadZip={vi.fn()} />);
    expect(screen.getByText(/右のパネルで設定を調整/)).toBeInTheDocument();
  });

  it('処理中は進捗を表示', () => {
    const progress: BatchProgress = {
      total: 5, completed: 2, failed: 1, errors: [], status: 'processing', zipBlob: null,
    };
    const { container } = render(<BatchPanel batchProgress={progress} onDownloadZip={vi.fn()} />);
    expect(screen.getByText('3 / 5枚')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    // 成功数を green コンテナ内で確認
    const successBox = container.querySelector('.bg-green-50');
    expect(successBox).not.toBeNull();
    expect(successBox!.querySelector('.text-green-600')!.textContent).toBe('2');
  });

  it('エラーリスト表示', () => {
    const progress: BatchProgress = {
      total: 2, completed: 1, failed: 1,
      errors: [{ file: 'photo.jpg', error: '処理失敗' }],
      status: 'completed', zipBlob: new Blob(),
    };
    render(<BatchPanel batchProgress={progress} onDownloadZip={vi.fn()} />);
    expect(screen.getByText('photo.jpg: 処理失敗')).toBeInTheDocument();
  });

  it('完了時ZIPダウンロードボタン表示', () => {
    const onDownload = vi.fn();
    const progress: BatchProgress = {
      total: 3, completed: 3, failed: 0, errors: [], status: 'completed', zipBlob: new Blob(),
    };
    render(<BatchPanel batchProgress={progress} onDownloadZip={onDownload} />);
    const btn = screen.getByText(/ZIPダウンロード/);
    fireEvent.click(btn);
    expect(onDownload).toHaveBeenCalled();
  });
});
