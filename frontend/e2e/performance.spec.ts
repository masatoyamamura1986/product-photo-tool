import { test, expect } from '@playwright/test';
import path from 'path';

const FIXTURES_DIR = path.resolve(__dirname, 'fixtures');

/**
 * パフォーマンス計測 E2E テスト
 *
 * ページロード時間、UI操作の応答性、画像アップロードの速度を計測する。
 * 閾値を超えた場合はテスト失敗とする。
 */
test.describe('Performance', () => {
  test('should load the page within acceptable time', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const loadTime = Date.now() - startTime;

    // ページ読み込み: 10秒以内
    expect(loadTime).toBeLessThan(10_000);

    // 主要なUI要素が表示されるまでの時間を計測
    const uiStartTime = Date.now();
    await expect(page.getByTestId('image-uploader')).toBeVisible();
    await expect(page.getByTestId('process-button')).toBeVisible();
    const uiReadyTime = Date.now() - uiStartTime;

    // UI要素の表示: 5秒以内
    expect(uiReadyTime).toBeLessThan(5_000);

    // パフォーマンスメトリクスをログ出力
    // eslint-disable-next-line no-console
    console.log(`[Performance] Page load (domcontentloaded): ${loadTime}ms`);
    // eslint-disable-next-line no-console
    console.log(`[Performance] UI ready: ${uiReadyTime}ms`);
  });

  test('should measure Web Vitals metrics', async ({ page }) => {
    await page.goto('/');

    // Navigation Timing API からメトリクスを取得
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        // DNS lookup
        dnsLookup: navigation.domainLookupEnd - navigation.domainLookupStart,
        // TCP connection
        tcpConnect: navigation.connectEnd - navigation.connectStart,
        // Time to First Byte
        ttfb: navigation.responseStart - navigation.requestStart,
        // DOM Content Loaded
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        // Full page load
        loadComplete: navigation.loadEventEnd - navigation.fetchStart,
        // DOM Interactive
        domInteractive: navigation.domInteractive - navigation.fetchStart,
      };
    });

    // eslint-disable-next-line no-console
    console.log('[Performance] Web Vitals:', JSON.stringify(metrics, null, 2));

    // 基本的な閾値チェック
    expect(metrics.ttfb).toBeLessThan(3_000); // TTFB: 3秒以内
    expect(metrics.domContentLoaded).toBeLessThan(10_000); // DOMContentLoaded: 10秒以内
  });

  test('should upload image with acceptable latency', async ({ page }) => {
    await page.goto('/');

    const fileInput = page.getByTestId('file-input');

    // 画像アップロードの応答時間を計測
    const uploadStartTime = Date.now();
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));

    // サムネイル表示まで待つ
    await expect(page.getByText('1枚の画像')).toBeVisible();
    const uploadTime = Date.now() - uploadStartTime;

    // アップロード + プレビュー表示: 3秒以内
    expect(uploadTime).toBeLessThan(3_000);

    // eslint-disable-next-line no-console
    console.log(`[Performance] Image upload + preview: ${uploadTime}ms`);
  });

  test('should switch modes with acceptable latency', async ({ page }) => {
    await page.goto('/');

    // バッチモードへの切替時間を計測
    const switchStartTime = Date.now();
    await page.getByTestId('mode-batch').click();
    await expect(page.getByText('（複数選択可）')).toBeVisible();
    const switchTime = Date.now() - switchStartTime;

    // モード切替: 1秒以内
    expect(switchTime).toBeLessThan(1_000);

    // 単一モードに戻す
    const switchBackStartTime = Date.now();
    await page.getByTestId('mode-single').click();
    await expect(page.getByText('（複数選択可）')).not.toBeVisible();
    const switchBackTime = Date.now() - switchBackStartTime;

    expect(switchBackTime).toBeLessThan(1_000);

    // eslint-disable-next-line no-console
    console.log(`[Performance] Mode switch (single -> batch): ${switchTime}ms`);
    // eslint-disable-next-line no-console
    console.log(`[Performance] Mode switch (batch -> single): ${switchBackTime}ms`);
  });

  test('should handle multiple file uploads without significant delay', async ({ page }) => {
    await page.goto('/');

    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');

    // 3ファイルの同時アップロード時間を計測
    const batchUploadStartTime = Date.now();
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
      path.join(FIXTURES_DIR, 'batch-product-03.png'),
    ]);
    await expect(page.getByText('3枚の画像')).toBeVisible();
    const batchUploadTime = Date.now() - batchUploadStartTime;

    // 3ファイルアップロード + プレビュー: 5秒以内
    expect(batchUploadTime).toBeLessThan(5_000);

    // eslint-disable-next-line no-console
    console.log(`[Performance] Batch upload (3 files): ${batchUploadTime}ms`);
  });

  test('should toggle settings without lag', async ({ page }) => {
    await page.goto('/');

    const shadowToggle = page.getByTestId('shadow-toggle');

    // シャドウ切替の応答時間を計測
    const toggleStartTime = Date.now();
    await shadowToggle.click();
    await expect(shadowToggle).toHaveAttribute('data-state', 'unchecked');
    const toggleTime = Date.now() - toggleStartTime;

    // トグル操作: 500ms以内
    expect(toggleTime).toBeLessThan(500);

    // 再度ONにする
    const toggleBackStartTime = Date.now();
    await shadowToggle.click();
    await expect(shadowToggle).toHaveAttribute('data-state', 'checked');
    await expect(page.getByText('透明度')).toBeVisible();
    const toggleBackTime = Date.now() - toggleBackStartTime;

    expect(toggleBackTime).toBeLessThan(500);

    // eslint-disable-next-line no-console
    console.log(`[Performance] Shadow toggle OFF: ${toggleTime}ms`);
    // eslint-disable-next-line no-console
    console.log(`[Performance] Shadow toggle ON: ${toggleBackTime}ms`);
  });

  test('should measure background image upload performance', async ({ page }) => {
    await page.goto('/');

    const bgFileInput = page.getByTestId('bg-file-input');

    // 背景画像アップロードの応答時間を計測
    const bgUploadStartTime = Date.now();
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 背景画像のプレビュー表示まで待つ
    const bgUploader = page.getByTestId('background-uploader');
    await expect(bgUploader.getByRole('img', { name: '背景画像' })).toBeVisible();
    const bgUploadTime = Date.now() - bgUploadStartTime;

    // 背景画像アップロード + プレビュー: 3秒以内
    expect(bgUploadTime).toBeLessThan(3_000);

    // eslint-disable-next-line no-console
    console.log(`[Performance] Background image upload: ${bgUploadTime}ms`);
  });
});
