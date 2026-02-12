'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { BatchProgress } from '@/types';

interface BatchPanelProps {
  batchProgress: BatchProgress | null;
  onDownloadZip: () => void;
}

function calcProgressPercent(progress: BatchProgress): number {
  if (progress.total === 0) return 0;
  return Math.round(((progress.completed + progress.failed) / progress.total) * 100);
}

export function BatchPanel({ batchProgress, onDownloadZip }: BatchPanelProps) {
  if (!batchProgress) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-sm text-muted-foreground">
            右のパネルで設定を調整して「一括処理開始」を押してください。
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            全画像に同じ設定が適用されます。処理後はZIPでまとめてダウンロードできます。
          </p>
        </CardContent>
      </Card>
    );
  }

  const percent = calcProgressPercent(batchProgress);
  const remaining = batchProgress.total - batchProgress.completed - batchProgress.failed;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">一括処理</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div data-testid="batch-progress" className="space-y-2">
          <Progress value={percent} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{batchProgress.completed + batchProgress.failed} / {batchProgress.total}枚</span>
            <span>{percent}%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-green-600">{batchProgress.completed}</div>
            <div className="text-xs text-green-600">成功</div>
          </div>
          <div className="bg-red-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-red-600">{batchProgress.failed}</div>
            <div className="text-xs text-red-600">失敗</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-gray-600">{remaining}</div>
            <div className="text-xs text-gray-600">残り</div>
          </div>
        </div>

        {batchProgress.errors.length > 0 && (
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-1">エラー一覧:</p>
            <ul className="text-xs text-red-600 space-y-0.5">
              {batchProgress.errors.map((err, i) => (
                <li key={i}>{err.file}: {err.error}</li>
              ))}
            </ul>
          </div>
        )}

        {batchProgress.status === 'completed' && batchProgress.zipBlob && (
          <Button data-testid="zip-download-button" className="w-full" onClick={onDownloadZip}>
            ZIPダウンロード（{batchProgress.completed}枚）
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
