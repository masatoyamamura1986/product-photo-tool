import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ControlPanel } from '@/components/ControlPanel';
import { DEFAULT_PROCESSING_OPTIONS } from '@/types';

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}));

describe('ControlPanel', () => {
  const defaultProps = {
    options: { ...DEFAULT_PROCESSING_OPTIONS },
    onOptionsChange: vi.fn(),
    backgroundUrl: 'blob:bg',
    onBackgroundChange: vi.fn(),
    onBackgroundRemove: vi.fn(),
    onProcess: vi.fn(),
    onBatchProcess: vi.fn(),
    processing: false,
    mode: 'single' as const,
    fileCount: 1,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('リフレクションスイッチのトグル', () => {
    render(<ControlPanel {...defaultProps} />);
    const reflSwitch = screen.getByRole('switch', { name: /映り込み/ });
    fireEvent.click(reflSwitch);
    expect(defaultProps.onOptionsChange).toHaveBeenCalledWith(
      expect.objectContaining({ reflectionEnabled: true })
    );
  });

  it('singleモードで処理実行ボタン', () => {
    render(<ControlPanel {...defaultProps} />);
    const btn = screen.getByText('処理実行');
    fireEvent.click(btn);
    expect(defaultProps.onProcess).toHaveBeenCalled();
  });

  it('batchモードで一括処理ボタン', () => {
    render(<ControlPanel {...defaultProps} mode="batch" fileCount={5} />);
    const btn = screen.getByText('一括処理（5枚）');
    fireEvent.click(btn);
    expect(defaultProps.onBatchProcess).toHaveBeenCalled();
  });

  it('processing中はボタンdisabled', () => {
    render(<ControlPanel {...defaultProps} processing={true} />);
    expect(screen.getByText('処理中...')).toBeDisabled();
  });

  it('背景未設定時はボタンdisabled', () => {
    render(<ControlPanel {...defaultProps} backgroundUrl={null} />);
    expect(screen.getByText('処理実行')).toBeDisabled();
  });
});
