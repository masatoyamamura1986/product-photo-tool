import { test, expect } from '@playwright/test';
import path from 'path';

const FIXTURES_DIR = path.resolve(__dirname, 'fixtures');

/**
 * 単一処理フローの E2E テスト
 *
 * @imgly/background-removal はブラウザ内MLモデルを使用するため、
 * 実際の画像処理を伴うテストは長いタイムアウトを設定している。
 * CI環境では `SKIP_ML_TESTS=1` でスキップ可能。
 */
test.describe('Single Processing Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the page with correct title and header', async ({ page }) => {
    // ページタイトルの確認
    await expect(page).toHaveTitle(/Product Photo/i);

    // ヘッダー要素の確認
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Product Photo Retouch');

    // サブタイトル
    await expect(page.getByText('商品写真の白抜き・レタッチツール')).toBeVisible();

    // モード切替ボタンが表示されている
    await expect(page.getByTestId('mode-single')).toBeVisible();
    await expect(page.getByTestId('mode-batch')).toBeVisible();

    // デフォルトで単一処理モードがアクティブ
    const singleButton = page.getByTestId('mode-single');
    await expect(singleButton).toHaveClass(/bg-white/);
  });

  test('should display image uploader area', async ({ page }) => {
    // アップロードエリアの確認
    const uploader = page.getByTestId('image-uploader');
    await expect(uploader).toBeVisible();

    // ドロップゾーンの確認
    const dropzone = page.getByTestId('upload-dropzone');
    await expect(dropzone).toBeVisible();
    await expect(dropzone).toHaveAttribute('aria-label', '画像をアップロード');

    // 説明テキストの確認
    await expect(page.getByText('ここに画像をドラッグ&ドロップ')).toBeVisible();
  });

  test('should display control panel with settings', async ({ page }) => {
    // 設定パネルの確認
    await expect(page.getByText('設定')).toBeVisible();

    // 背景画像セクション
    await expect(page.getByText('背景画像', { exact: true })).toBeVisible();
    const bgUploader = page.getByTestId('background-uploader');
    await expect(bgUploader).toBeVisible();

    // シャドウ設定
    await expect(page.getByText('シャドウ', { exact: true })).toBeVisible();
    await expect(page.getByTestId('shadow-toggle')).toBeVisible();

    // リフレクション設定
    await expect(page.getByText('リフレクション', { exact: true })).toBeVisible();

    // 処理ボタン（無効状態 = ファイル未選択）
    const processButton = page.getByTestId('process-button');
    await expect(processButton).toBeVisible();
    await expect(processButton).toBeDisabled();
  });

  test('should upload product image via file input', async ({ page }) => {
    const fileInput = page.getByTestId('file-input');

    // PNG をアップロード
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));

    // アップロード後: サムネイルが表示される
    await expect(page.getByText('1枚の画像')).toBeVisible();

    // プレビューパネルが表示される（単一モード + ファイルあり）
    await expect(page.getByTestId('preview-result')).toBeVisible();
    await expect(page.getByText('元画像')).toBeVisible();
    await expect(page.getByText('処理後')).toBeVisible();
  });

  test('should upload background image', async ({ page }) => {
    const bgFileInput = page.getByTestId('bg-file-input');

    // 背景画像をアップロード
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 背景画像プレビューが表示される
    const bgUploader = page.getByTestId('background-uploader');
    await expect(bgUploader.getByRole('img', { name: '背景画像' })).toBeVisible();

    // 「変更」「削除」ボタンが表示される
    await expect(bgUploader.getByRole('button', { name: '変更' })).toBeVisible();
    await expect(bgUploader.getByRole('button', { name: '削除' })).toBeVisible();
  });

  test('should enable process button when both images are uploaded', async ({ page }) => {
    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    // 処理ボタンは初期状態で無効
    await expect(page.getByTestId('process-button')).toBeDisabled();

    // 商品画像をアップロード
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));

    // まだ背景がないので無効
    await expect(page.getByTestId('process-button')).toBeDisabled();

    // 背景画像をアップロード
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 両方揃ったので有効になる
    await expect(page.getByTestId('process-button')).toBeEnabled();
  });

  test('should remove background image', async ({ page }) => {
    const bgFileInput = page.getByTestId('bg-file-input');

    // 背景画像をアップロード
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 背景画像が表示される
    const bgUploader = page.getByTestId('background-uploader');
    await expect(bgUploader.getByRole('img', { name: '背景画像' })).toBeVisible();

    // 削除ボタンをクリック
    await bgUploader.getByRole('button', { name: '削除' }).click();

    // 背景画像選択ボタンに戻る
    await expect(page.getByText('背景画像を選択')).toBeVisible();
  });

  test('should toggle shadow setting', async ({ page }) => {
    const shadowToggle = page.getByTestId('shadow-toggle');

    // デフォルトでシャドウはON
    await expect(shadowToggle).toHaveAttribute('data-state', 'checked');

    // 透明度スライダーが表示されている
    await expect(page.getByText('透明度')).toBeVisible();

    // シャドウをOFFにする
    await shadowToggle.click();
    await expect(shadowToggle).toHaveAttribute('data-state', 'unchecked');

    // 透明度スライダーが非表示になる
    await expect(page.getByText('透明度')).not.toBeVisible();
  });

  test('should replace product image when uploading another', async ({ page }) => {
    const fileInput = page.getByTestId('file-input');

    // 1枚目をアップロード
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));
    await expect(page.getByText('1枚の画像')).toBeVisible();

    // 2枚目をアップロード（単一モードでは置き換え）
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-1x1.png'));
    await expect(page.getByText('1枚の画像')).toBeVisible();
  });

  /**
   * ML処理を伴うテスト: @imgly/background-removal のモデルDL + 推論
   * タイムアウト 120秒、CI環境ではスキップ
   */
  test('should process image and show result', async ({ page }) => {
    test.skip(!!process.env.SKIP_ML_TESTS, 'ML処理テストはCI環境ではスキップ');
    test.setTimeout(120_000);

    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    // 画像をアップロード
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 処理実行
    const processButton = page.getByTestId('process-button');
    await expect(processButton).toBeEnabled();
    await processButton.click();

    // 処理中表示の確認
    await expect(page.getByRole('status')).toBeVisible({ timeout: 5_000 });

    // 処理完了を待つ（ML処理のため長めのタイムアウト）
    await expect(page.getByRole('status')).not.toBeVisible({ timeout: 120_000 });

    // 処理後画像が表示される
    await expect(page.getByRole('img', { name: '処理後画像' })).toBeVisible();

    // 処理時間が表示される
    await expect(page.getByText(/処理時間:/)).toBeVisible();
  });

  test('should show download button after processing', async ({ page }) => {
    test.skip(!!process.env.SKIP_ML_TESTS, 'ML処理テストはCI環境ではスキップ');
    test.setTimeout(120_000);

    const fileInput = page.getByTestId('file-input');
    const bgFileInput = page.getByTestId('bg-file-input');

    // 画像をアップロード
    await fileInput.setInputFiles(path.join(FIXTURES_DIR, 'product-10x10.png'));
    await bgFileInput.setInputFiles(path.join(FIXTURES_DIR, 'background.png'));

    // 処理実行
    await page.getByTestId('process-button').click();

    // 処理完了を待つ
    await expect(page.getByTestId('download-button')).toBeVisible({ timeout: 120_000 });

    // ダウンロードリンクの確認
    const downloadLink = page.getByTestId('download-button').locator('a');
    await expect(downloadLink).toHaveAttribute('download', 'processed.jpg');
  });
});
