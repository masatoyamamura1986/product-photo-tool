# CLAUDE.md - Product Photo Retouch Tool

## プロジェクト概要
EC事業者向けの商品写真レタッチWebアプリ。
商品写真の背景除去 → ユーザー指定の背景画像に合成 → 影・反射追加をブラウザ内で完結する。

## 実装ステータス
- **Phase 1**: 背景除去 + 合成 --- 完了
- **Phase 2**: 影・反射・リサイズ --- 完了
- **Phase 3**: バッチ処理・ZIP出力・UI改善 --- 完了

## 技術スタック
- **Framework**: Next.js 14 (App Router) / TypeScript / Tailwind CSS / shadcn/ui
- **背景除去**: @imgly/background-removal（ブラウザ内ML）
- **画像合成**: Canvas API（影・反射・リサイズ）
- **ZIP生成**: JSZip
- **テスト**: Vitest + @testing-library/react（ユニット）、Playwright（E2E）
- **デプロイ**: Vercel

> **Note**: Python Backend は廃止。全処理がブラウザ内で完結する。

## ディレクトリ構成
```
product-photo-tool/
├── frontend/              # Next.js アプリ
│   ├── app/               # App Router pages
│   ├── components/        # UI コンポーネント
│   ├── lib/
│   │   └── processing/    # 画像処理パイプライン
│   ├── hooks/             # カスタム hooks
│   ├── types/             # 型定義
│   ├── __tests__/         # ユニットテスト (Vitest)
│   ├── e2e/               # E2Eテスト (Playwright)
│   └── vercel.json        # Vercel設定
├── docs/                  # ドキュメント
└── CLAUDE.md
```

## 開発コマンド
```bash
cd frontend
npm install
npm run dev           # 開発サーバー (localhost:3000)
npm run build         # 本番ビルド
npm run lint          # ESLint
npm run test          # Vitest 実行
npm run test:watch    # Vitest ウォッチモード
npm run test:coverage # カバレッジ付きテスト実行
npm run test:e2e      # Playwright E2Eテスト
```

## テスト
- **テストファイル数**: 17ファイル（ユニットテスト）
- **テストケース数**: 87テスト
- **全体カバレッジ**: 約91%（Statements）
- **テストフレームワーク**: Vitest + @testing-library/react
- **E2Eテスト**: Playwright（`e2e/` ディレクトリ、テストケースは今後追加予定）

### カバレッジ詳細
| カテゴリ | Stmts | Branch | Funcs | Lines |
|----------|-------|--------|-------|-------|
| lib/processing/ | 98.7% | 96.8% | 100% | 98.7% |
| components/ | 96.3% | 85.1% | 59.0% | 96.3% |
| hooks/ | 96.5% | 84.0% | 83.3% | 96.5% |
| lib/ | 100% | 92.8% | 100% | 100% |

## 画像処理パイプライン（ブラウザ内）
1. @imgly/background-removal で背景除去 → 透過画像
2. Canvas API でユーザー指定の背景画像に合成
3. Canvas API でソフトシャドウ追加（ON/OFF）
4. Canvas API でリフレクション追加（ON/OFF）
5. Canvas API でリサイズ → JPG出力

## Vercel デプロイ手順
1. [Vercel](https://vercel.com) でGitHubリポジトリをインポート
2. **Root Directory** を `product-photo-tool/frontend` に設定
3. Framework Preset は「Next.js」が自動検出される
4. デプロイ実行（`vercel.json` で `"framework": "nextjs"` を設定済み）

### 環境変数
- 現時点で必要な環境変数はなし（全処理がブラウザ内で完結）

## 注意事項
- @imgly は初回アクセス時にモデル(~40MB)を自動DL。以降はブラウザキャッシュ
- 全処理がブラウザ内で実行される（サーバーへの画像送信なし）
- バッチ処理は逐次実行（メモリ管理のため1枚ずつ処理）
- ファイルアップロードの上限は 20MB/枚

## ドキュメント
- [docs/PRD.md](docs/PRD.md) - プロダクト要件定義書
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - アーキテクチャ設計書
- [docs/DEVELOPMENT_PLAN.md](docs/DEVELOPMENT_PLAN.md) - 開発手順書（タスク分割・テスト計画・CI/CD計画）
- [frontend/README.md](frontend/README.md) - フロントエンド README
