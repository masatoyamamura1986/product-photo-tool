import { test, expect } from '@playwright/test';
import path from 'path';

const FIXTURES_DIR = path.resolve(__dirname, 'fixtures');

/**
 * バッチ処理フローの E2E テスト
 *
 * バッチモードでは複数画像をアップロードし、一括で背景除去 + 合成処理を実行する。
 * 処理完了後は ZIP ファイルとしてダウンロード可能。
 */
test.describe('Batch Processing Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should switch to batch mode', async ({ page }) => {
    const batchButton = page.getByTestId('mode-batch');
    const singleButton = page.getByTestId('mode-single');

    // 初期状態: 単一モード
    await expect(singleButton).toHaveClass(/bg-white/);

    // バッチモードに切替
    await batchButton.click();
    await expect(batchButton).toHaveClass(/bg-white/);

    // 単一モードのアクティブスタイルが消える
    await expect(singleButton).not.toHaveClass(/bg-white.*shadow/);
  });

  test('should show multiple selection hint in batch mode', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    // 複数選択可の表示を確認
    await expect(page.getByText('（複数選択可）')).toBeVisible();
  });

  test('should upload multiple images in batch mode', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');

    // 複数ファイルをアップロード
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
      path.join(FIXTURES_DIR, 'batch-product-03.png'),
    ]);

    // 3枚がアップロードされた表示
    await expect(page.getByText('3枚の画像')).toBeVisible();
  });

  test('should accumulate images on multiple uploads in batch mode', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');

    // 1回目: 2枚アップロード
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
    ]);
    await expect(page.getByText('2枚の画像')).toBeVisible();

    // 2回目: 1枚追加
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'batch-product-03.png'));
    await expect(page.getByText('3枚の画像')).toBeVisible();
  });

  test('should show batch instructions panel when images uploaded', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'batch-product-01.png'));

    // バッチ操作の案内が表示される
    await expect(
      page.getByText('右のパネルで設定を調整して「一括処理開始」を押してください。')
    ).toBeVisible();
  });

  test('should show batch process button with file count', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    // 3枚アップロード
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
      path.join(FIXTURES_DIR, 'batch-product-03.png'),
    ]);

    // 背景画像をアップロード
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // バッチ処理ボタンにファイル数が表示される
    const processButton = page.getByTestId('process-button');
    await expect(processButton).toContainText('一括処理（3枚）');
    await expect(processButton).toBeEnabled();
  });

  test('should disable process button without background image', async ({ page }) => {
    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');

    // 画像のみアップロード（背景なし）
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'batch-product-01.png'));

    // 処理ボタンは無効
    await expect(page.getByTestId('process-button')).toBeDisabled();
  });

  test('should clear files when switching modes', async ({ page }) => {
    // バッチモードで画像アップロード
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
    ]);
    await expect(page.getByText('2枚の画像')).toBeVisible();

    // 単一モードに戻す
    await page.getByTestId('mode-single').click();

    // ファイルがクリアされている
    await expect(page.getByText('2枚の画像')).not.toBeVisible();
    await expect(page.getByText('1枚の画像')).not.toBeVisible();
  });

  /**
   * ML処理を伴うバッチテスト: 複数画像の逐次処理
   * タイムアウト 180秒、CI環境ではスキップ
   */
  test('should process batch and show progress', async ({ page }) => {
    test.skip(!!process.env.SKIP_ML_TESTS, 'ML処理テストはCI環境ではスキップ');
    test.setTimeout(180_000);

    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    // 画像をアップロード
    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
      path.join(FIXTURES_DIR, 'batch-product-03.png'),
    ]);

    // 背景画像をアップロード
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 一括処理を実行
    await page.getByTestId('process-button').click();

    // 進捗表示が出現する
    await expect(page.getByTestId('batch-progress')).toBeVisible({ timeout: 10_000 });

    // 「一括処理」タイトルが表示される
    await expect(page.getByText('一括処理')).toBeVisible();

    // 進捗のパーセンテージが表示される
    await expect(page.getByText(/%/)).toBeVisible();

    // 処理完了を待つ
    await expect(page.getByTestId('zip-download-button')).toBeVisible({ timeout: 180_000 });

    // ZIPダウンロードボタンのテキスト確認
    await expect(page.getByTestId('zip-download-button')).toContainText('ZIPダウンロード');
  });

  /**
   * バッチ処理完了後の統計表示テスト
   */
  test('should show success/fail/remaining counts during batch', async ({ page }) => {
    test.skip(!!process.env.SKIP_ML_TESTS, 'ML処理テストはCI環境ではスキップ');
    test.setTimeout(180_000);

    // バッチモードに切替
    await page.getByTestId('mode-batch').click();

    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    await fileInput.setInputFiles([
      path.join(FIXTURES_DIR, 'batch-product-01.png'),
      path.join(FIXTURES_DIR, 'batch-product-02.png'),
    ]);
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 一括処理を実行
    await page.getByTestId('process-button').click();

    // 進捗パネルの出現を待つ
    await expect(page.getByTestId('batch-progress')).toBeVisible({ timeout: 10_000 });

    // 成功/失敗/残りの表示を確認
    await expect(page.getByText('成功')).toBeVisible();
    await expect(page.getByText('失敗')).toBeVisible();
    await expect(page.getByText('残り')).toBeVisible();
  });
});
