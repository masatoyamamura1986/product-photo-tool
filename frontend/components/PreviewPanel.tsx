'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PreviewPanelProps {
  originalUrl: string | undefined;
  resultUrl: string | null;
  processing: boolean;
  processingTime: number | null;
}

function formatTime(ms: number): string {
  return `${(ms / 1000).toFixed(1)}秒`;
}

export function PreviewPanel({
  originalUrl,
  resultUrl,
  processing,
  processingTime,
}: PreviewPanelProps) {
  return (
    <Card data-testid="preview-result">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">プレビュー</CardTitle>
          {processingTime !== null && (
            <span className="text-xs text-muted-foreground">
              処理時間: {formatTime(processingTime)}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-2 text-center">元画像</p>
            <div className="aspect-square bg-muted rounded-lg border flex items-center justify-center overflow-hidden">
              {originalUrl ? (
                <Image src={originalUrl} alt="元画像" width={400} height={400} className="max-w-full max-h-full object-contain" />
              ) : (
                <span className="text-muted-foreground text-sm">画像をアップロード</span>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-2 text-center">処理後</p>
            <div className="aspect-square bg-muted rounded-lg border flex items-center justify-center overflow-hidden checkerboard">
              {processing ? (
                <div className="text-center" role="status">
                  <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">処理中...</p>
                </div>
              ) : resultUrl ? (
                <Image src={resultUrl} alt="処理後画像" width={400} height={400} className="max-w-full max-h-full object-contain" />
              ) : (
                <span className="text-muted-foreground text-sm">処理を実行してください</span>
              )}
            </div>
          </div>
        </div>

        {resultUrl && (
          <div className="mt-4 flex justify-end">
            <Button asChild variant="default" size="sm" data-testid="download-button">
              <a href={resultUrl} download="processed.jpg">ダウンロード</a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
