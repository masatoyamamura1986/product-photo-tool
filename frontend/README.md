# Product Photo Retouch Tool

EC事業者向けの商品写真レタッチWebアプリです。商品写真の背景除去、背景合成、影・反射追加をブラウザ内で完結します。

## 特徴

- 背景除去（@imgly/background-removal によるブラウザ内ML処理）
- ユーザー指定の背景画像に合成
- ソフトシャドウ・リフレクション追加
- リサイズ・JPG出力
- バッチ処理（複数画像一括処理）
- ZIP一括ダウンロード
- サーバーへの画像送信なし（全処理がブラウザ内で完結）

## セットアップ

```bash
# 依存パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## 使い方

1. **商品画像をアップロード** - ドラッグ&ドロップまたはファイル選択で商品写真を追加（最大20MB/枚）
2. **背景画像を設定** - 合成したい背景画像をアップロード
3. **オプションを調整** - シャドウ・リフレクションのON/OFF、出力サイズを設定
4. **処理を実行** - 背景除去 → 合成 → エフェクト適用が自動で実行される
5. **結果をダウンロード** - 個別ダウンロードまたはZIP一括ダウンロード

## 技術スタック

| 項目 | 技術 |
|------|------|
| フレームワーク | Next.js 14 (App Router) |
| 言語 | TypeScript |
| スタイル | Tailwind CSS + shadcn/ui |
| 背景除去 | @imgly/background-removal |
| 画像合成 | Canvas API |
| ZIP生成 | JSZip |
| テスト | Vitest + @testing-library/react |
| E2Eテスト | Playwright |

## ディレクトリ構成

```
frontend/
├── app/               # App Router pages (layout.tsx, page.tsx)
├── components/        # UI コンポーネント
│   ├── ui/            # shadcn/ui 基盤コンポーネント
│   ├── ImageUploader.tsx
│   ├── BackgroundUploader.tsx
│   ├── ControlPanel.tsx
│   ├── PreviewPanel.tsx
│   └── BatchPanel.tsx
├── lib/
│   ├── processing/    # 画像処理パイプライン
│   │   ├── background-removal.ts
│   │   ├── compose.ts
│   │   ├── shadow.ts
│   │   ├── reflection.ts
│   │   ├── resize.ts
│   │   └── pipeline.ts
│   ├── batch.ts       # バッチ処理
│   ├── zip.ts         # ZIP生成
│   └── utils.ts       # ユーティリティ
├── hooks/             # カスタム hooks
├── types/             # 型定義
├── __tests__/         # ユニットテスト
├── e2e/               # E2Eテスト
└── vercel.json        # Vercel設定
```

## テスト

```bash
# ユニットテスト実行
npm run test

# ウォッチモード
npm run test:watch

# カバレッジ付き実行
npm run test:coverage

# E2Eテスト
npm run test:e2e
```

### カバレッジ
- テストファイル: 17ファイル / 87テストケース
- 全体カバレッジ: 約91%（Statements）

## デプロイ（Vercel）

1. [Vercel](https://vercel.com) でGitHubリポジトリをインポート
2. **Root Directory** を `product-photo-tool/frontend` に設定
3. Framework Preset は「Next.js」が自動検出される
4. デプロイ実行

環境変数の設定は不要です（全処理がブラウザ内で完結するため）。

## 注意事項

- @imgly/background-removal は初回アクセス時にMLモデル（約40MB）を自動ダウンロードします。以降はブラウザキャッシュが利用されます。
- バッチ処理はメモリ管理のため1枚ずつ逐次実行されます。
- ファイルアップロードの上限は 20MB/枚 です。

## ライセンス

Private
