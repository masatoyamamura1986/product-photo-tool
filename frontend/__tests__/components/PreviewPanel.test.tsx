import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PreviewPanel } from '@/components/PreviewPanel';

describe('PreviewPanel', () => {
  it('元画像未設定時のプレースホルダー', () => {
    render(<PreviewPanel originalUrl={undefined} resultUrl={null} processing={false} processingTime={null} />);
    expect(screen.getByText('画像をアップロード')).toBeInTheDocument();
  });

  it('処理中はスピナーを表示', () => {
    render(<PreviewPanel originalUrl="blob:url" resultUrl={null} processing={true} processingTime={null} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('処理中...')).toBeInTheDocument();
  });

  it('処理後は結果画像を表示', () => {
    render(<PreviewPanel originalUrl="blob:url" resultUrl="blob:result" processing={false} processingTime={1500} />);
    expect(screen.getByAltText('処理後画像')).toBeInTheDocument();
    expect(screen.getByText('処理時間: 1.5秒')).toBeInTheDocument();
  });

  it('結果画像があればダウンロードボタン表示', () => {
    render(<PreviewPanel originalUrl="blob:url" resultUrl="blob:result" processing={false} processingTime={null} />);
    expect(screen.getByText('ダウンロード')).toBeInTheDocument();
  });
});
