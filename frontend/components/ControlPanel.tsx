'use client';

import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { BackgroundUploader } from '@/components/BackgroundUploader';
import type { ProcessingOptions } from '@/types';

interface ControlPanelProps {
  options: ProcessingOptions;
  onOptionsChange: (options: ProcessingOptions) => void;
  backgroundUrl: string | null;
  onBackgroundChange: (file: File) => void;
  onBackgroundRemove: () => void;
  onProcess: () => void;
  onBatchProcess: () => void;
  processing: boolean;
  mode: 'single' | 'batch';
  fileCount: number;
}

function parseSizeInput(value: string): number | null {
  if (value === '' || value === '0') return null;
  const num = parseInt(value, 10);
  return isNaN(num) || num <= 0 ? null : num;
}

export function ControlPanel({
  options,
  onOptionsChange,
  backgroundUrl,
  onBackgroundChange,
  onBackgroundRemove,
  onProcess,
  onBatchProcess,
  processing,
  mode,
  fileCount,
}: ControlPanelProps) {
  const update = useCallback(
    (partial: Partial<ProcessingOptions>) => {
      onOptionsChange({ ...options, ...partial });
    },
    [options, onOptionsChange]
  );

  const canProcess = fileCount > 0 && backgroundUrl !== null && !processing;

  return (
    <Card className="lg:sticky lg:top-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">設定</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 背景画像 */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            背景画像
          </Label>
          <BackgroundUploader
            backgroundUrl={backgroundUrl}
            onBackgroundChange={onBackgroundChange}
            onBackgroundRemove={onBackgroundRemove}
          />
        </div>

        {/* リフレクション設定 */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            リフレクション
          </Label>
          <div className="flex items-center justify-between">
            <Label htmlFor="reflection-switch" className="text-sm">映り込み</Label>
            <Switch
              id="reflection-switch"
              checked={options.reflectionEnabled}
              onCheckedChange={(checked) => update({ reflectionEnabled: checked })}
            />
          </div>
        </div>

        {/* 出力サイズ */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            出力サイズ
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="output-width" className="text-xs text-muted-foreground">幅</Label>
              <Input
                id="output-width"
                type="number"
                placeholder="自動"
                value={options.outputWidth ?? ''}
                onChange={(e) => update({ outputWidth: parseSizeInput(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="output-height" className="text-xs text-muted-foreground">高さ</Label>
              <Input
                id="output-height"
                type="number"
                placeholder="自動"
                value={options.outputHeight ?? ''}
                onChange={(e) => update({ outputHeight: parseSizeInput(e.target.value) })}
              />
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">空欄 = 背景画像と同じサイズ</p>
        </div>

        {/* 実行ボタン */}
        <div className="pt-2">
          {mode === 'single' ? (
            <Button data-testid="process-button" className="w-full" disabled={!canProcess} onClick={onProcess}>
              {processing ? '処理中...' : '処理実行'}
            </Button>
          ) : (
            <Button data-testid="process-button" className="w-full" disabled={!canProcess} onClick={onBatchProcess}>
              {processing ? '処理中...' : `一括処理（${fileCount}枚）`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
