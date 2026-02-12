# DEVELOPMENT_PLAN.md - 開発手順書

## 1. タスク分割（3フェーズ）

### Phase 1: 基盤構築

プロジェクト初期化、開発環境、CI/CD、リンター設定。

| # | タスク | 成果物 | 依存 |
|---|--------|--------|------|
| 1.1 | Next.js プロジェクト再初期化（既存frontend/をベースに） | package.json, tsconfig.json | - |
| 1.2 | ESLint + Prettier 設定 | .eslintrc.json, .prettierrc | 1.1 |
| 1.3 | Vitest + React Testing Library 設定 | vitest.config.ts | 1.1 |
| 1.4 | Playwright 設定 | playwright.config.ts | 1.1 |
| 1.5 | shadcn/ui セットアップ + テーマ設定 | components/ui/*.tsx, globals.css | 1.1 |
| 1.6 | GitHub Actions CI 設定 | .github/workflows/ci.yml | 1.2, 1.3 |
| 1.7 | 型定義（ProcessingOptions, BatchProgress等） | types/index.ts | 1.1 |
| 1.8 | 既存 backend/ ディレクトリの整理（アーカイブ or 削除） | - | 1.1 |

### Phase 2: 機能実装

画像処理パイプラインとUIコンポーネントを実装。

| # | タスク | 成果物 | 依存 |
|---|--------|--------|------|
| 2.1 | @imgly/background-removal ラッパー | lib/processing/background-removal.ts + tests | 1.7 |
| 2.2 | Canvas 背景画像合成モジュール | lib/processing/compose.ts + tests | 1.7 |
| 2.3 | Canvas ソフトシャドウモジュール | lib/processing/shadow.ts + tests | 1.7 |
| 2.4 | Canvas リフレクションモジュール | lib/processing/reflection.ts + tests | 1.7 |
| 2.5 | Canvas リサイズ + JPG出力モジュール | lib/processing/resize.ts + tests | 1.7 |
| 2.6 | 処理パイプライン統合 | lib/processing/pipeline.ts + tests | 2.1-2.5 |
| 2.7 | バッチ処理ロジック + JSZip | lib/batch.ts, lib/zip.ts + tests | 2.6 |
| 2.8 | ImageUploader コンポーネント | components/ImageUploader.tsx + tests | 1.5 |
| 2.9 | BackgroundUploader コンポーネント | components/BackgroundUploader.tsx + tests | 1.5 |
| 2.10 | ControlPanel コンポーネント | components/ControlPanel.tsx + tests | 1.5 |
| 2.11 | PreviewPanel コンポーネント | components/PreviewPanel.tsx + tests | 1.5 |
| 2.12 | BatchPanel コンポーネント | components/BatchPanel.tsx + tests | 1.5 |
| 2.13 | カスタムhooks（useProcessing） | hooks/useProcessing.ts + tests | 2.6 |
| 2.14 | カスタムhooks（useBatch） | hooks/useBatch.ts + tests | 2.7 |
| 2.15 | カスタムhooks（useBackgroundImage） | hooks/useBackgroundImage.ts + tests | 1.7 |
| 2.16 | メインページ統合 | app/page.tsx | 2.8-2.15 |
| 2.17 | エラー通知（toast導入） | toast統合 | 2.16 |
| 2.18 | レスポンシブ対応 | メディアクエリ追加 | 2.16 |

### Phase 3: 品質保証

テスト、パフォーマンス、ドキュメント最終化。

| # | タスク | 成果物 | 依存 |
|---|--------|--------|------|
| 3.1 | E2Eテスト（単一処理フロー） | e2e/single-processing.spec.ts | 2.16 |
| 3.2 | E2Eテスト（バッチ処理フロー） | e2e/batch-processing.spec.ts | 2.16 |
| 3.3 | パフォーマンス計測 + 最適化 | 計測結果ドキュメント | 2.16 |
| 3.4 | カバレッジ確認 + 不足テスト追加 | カバレッジレポート | 3.1, 3.2 |
| 3.5 | Vercelデプロイ確認 | 本番URL | 3.4 |
| 3.6 | CLAUDE.md / README.md 最終更新 | ドキュメント | 3.5 |

---

## 2. テスト計画

### 2.1 テスト戦略

```
          ┌──────────┐
          │   E2E    │  Playwright
          │ (少数)   │  主要ユーザーフロー 2本
          ├──────────┤
          │  Unit    │  Vitest + Testing Library
          │ (多数)   │  処理モジュール + hooks + コンポーネント
          └──────────┘
```

### 2.2 ユニットテスト（Vitest）

| モジュール | テスト内容 | カバレッジ目標 |
|-----------|-----------|-------------|
| `lib/processing/compose.ts` | 背景合成の出力サイズ、配置位置、エッジケース | 80% |
| `lib/processing/shadow.ts` | 影の描画、透明度パラメータ、ON/OFF | 80% |
| `lib/processing/reflection.ts` | 反射の描画、フェードアウト | 80% |
| `lib/processing/resize.ts` | リサイズ、アスペクト比維持、エッジケース | 90% |
| `lib/processing/pipeline.ts` | パイプライン実行順序、オプション組み合わせ | 80% |
| `lib/batch.ts` | バッチ逐次処理、進捗更新、エラー時の継続 | 80% |
| `hooks/useProcessing.ts` | 処理状態、ローディング、エラー | 75% |
| `hooks/useBatch.ts` | 進捗更新、完了判定、ZIPダウンロード | 75% |
| `components/ImageUploader.tsx` | D&D、ファイル選択、バリデーション | 70% |
| `components/ControlPanel.tsx` | スライダー操作、ON/OFF切り替え | 70% |

**注意:** `background-removal.ts` は @imgly のML推論を含むため、ユニットテストではモック化する。実際の背景除去品質はE2Eで確認。

### 2.3 E2Eテスト（Playwright）

| テストケース | シナリオ |
|------------|---------|
| `single-processing.spec.ts` | 商品写真アップロード → 背景画像アップロード → 影ON → 処理実行 → ダウンロード |
| `batch-processing.spec.ts` | 複数画像アップロード → 背景設定 → 一括処理 → 進捗確認 → ZIP DL |

### 2.4 カバレッジ目標

| 対象 | ツール | 目標 |
|------|--------|------|
| 全体 | Vitest + c8 | 70% |
| lib/processing/ | Vitest | 80% |
| hooks/ | Vitest | 75% |
| components/ | Vitest + RTL | 70% |

---

## 3. CI/CD計画

### 3.1 GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npx eslint . --max-warnings 0
      - run: npx tsc --noEmit

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npx vitest run --coverage

  build:
    runs-on: ubuntu-latest
    needs: [lint, test]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npm run build
```

### 3.2 パイプライン概要

```
PR / Push to main
    │
    ├── lint (eslint + tsc)    ─┐ 並列
    └── test (vitest + coverage) ─┘
                │
                ▼
          build (next build)
                │
                ▼
          ✅ All Green → Merge / Vercel自動デプロイ
```

### 3.3 品質ゲート

| チェック | 閾値 | 失敗時 |
|---------|------|--------|
| ESLint | warning 0 | ブロック |
| TypeScript | エラー 0 | ブロック |
| テストカバレッジ | 70% | 警告 |
| next build | 成功 | ブロック |

---

## 4. マイルストーン

| # | マイルストーン | 完了条件 |
|---|-------------|---------|
| M1 | 基盤完成 | `npm run dev` で起動、CI green、lint/type-checkパス |
| M2 | 単一処理動作 | 1枚の商品写真をアップロード → 背景合成 → DL が動作する |
| M3 | バッチ処理動作 | 複数画像の一括処理 → ZIP DLが動作する |
| M4 | リリース可能 | E2E全パス、Vercelデプロイ完了、ドキュメント最新化 |

---

## 5. リスクと対策

| リスク | 影響 | 対策 |
|--------|------|------|
| @imgly の背景除去品質が不十分 | 商品写真の仕上がりが悪い | 品質テストを早期に実施（Phase 2.1）。不十分なら remove.bg APIへの切り替えを検討 |
| ブラウザ性能差 | 低スペックPCで処理が遅い | 推奨スペックを明記。入力画像の長辺を2048pxに制限 |
| @imgly モデルの初回DL | 初回アクセスが遅い（10秒） | ローディング画面を表示。「初回のみ」と案内 |
| 大量画像でメモリ不足 | バッチ処理中にブラウザクラッシュ | 逐次処理（1枚ずつ）で メモリ管理。Canvas使い回し |
| Canvas API の制限 | 影・反射の品質が不十分 | CSS filter (blur) や OffscreenCanvas を活用 |

---

## 6. 実行チェックリスト

### Phase 1 完了チェック
- [ ] `npm run dev` でNext.jsが起動する
- [ ] `eslint` / `tsc --noEmit` がエラーなし
- [ ] `vitest run` が実行できる（テスト0件でOK）
- [ ] GitHub Actions CIがグリーン
- [ ] shadcn/ui コンポーネントが表示される

### Phase 2 完了チェック
- [ ] 単一画像: アップロード → 背景除去 → 背景合成 → 影 → 反射 → DL が動作
- [ ] バッチ: 複数画像 → 一括処理 → ZIP DLが動作
- [ ] エラー時にtoast通知が表示される
- [ ] `vitest --coverage` でカバレッジ70%以上

### Phase 3 完了チェック
- [ ] E2Eテスト2シナリオがパス
- [ ] 単一処理が1000x1000px画像で5秒以内
- [ ] Vercelデプロイが成功し、本番URLでアクセスできる
- [ ] CLAUDE.md / README.md が最新化

---

## 変更履歴

| 日付 | バージョン | 変更内容 |
|------|-----------|---------|
| 2026-02-10 | 1.0 | 初版作成（4フェーズ・40タスク・Python Backend構成） |
| 2026-02-10 | 2.0 | ブラウザ完結に全面改訂。3フェーズ・約25タスクに削減。Backend関連を全削除 |
