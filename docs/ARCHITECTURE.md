# ARCHITECTURE.md - Product Photo Retouch Tool

## 1. システム構成

```
┌──────────────────────────────────────────────────────────┐
│                     Browser (Chrome)                      │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │              Next.js 14 (App Router)                │  │
│  │                                                     │  │
│  │  ┌──────────────┐  ┌───────────────────────────┐   │  │
│  │  │ UI Layer     │  │ Processing Layer          │   │  │
│  │  │              │  │                           │   │  │
│  │  │ UploadArea   │  │ @imgly/background-removal │   │  │
│  │  │ ControlPanel │  │ Canvas API (合成/影/反射) │   │  │
│  │  │ PreviewPanel │  │ JSZip (ZIP生成)           │   │  │
│  │  │ BatchPanel   │  │ Web Workers (並列化)      │   │  │
│  │  └──────────────┘  └───────────────────────────┘   │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ※ サーバーへの画像送信なし。全処理がブラウザ内で完結      │
└──────────────────────────────────────────────────────────┘
                       │
                       │ 静的ファイル配信のみ
                       │
              ┌────────▼────────┐
              │   Vercel (CDN)   │
              │   静的ホスティング │
              └─────────────────┘
```

---

## 2. 技術選定と根拠

| 技術 | 選定理由 |
|------|---------|
| **Next.js 14 (App Router)** | React最新。Vercelへのゼロコンフィグデプロイ。SSG対応 |
| **TypeScript (strict)** | 型安全性。any禁止で品質担保 |
| **Tailwind CSS** | ユーティリティファーストで素早くUI構築 |
| **shadcn/ui** | コピー型UIライブラリ。カスタマイズ性が高く依存が軽い |
| **@imgly/background-removal** | ブラウザ内ML背景除去。サーバー不要、無料、枚数制限なし |
| **Canvas API** | ブラウザ標準の画像合成API。外部依存なし |
| **JSZip** | ブラウザ内ZIP生成。バッチ結果のまとめダウンロード用 |
| **Web Workers** | メインスレッドをブロックせずに重い処理を実行 |
| **Vitest** | Vite互換の高速テストランナー |
| **Playwright** | E2Eテスト。クロスブラウザ対応 |
| **Vercel** | Next.js開発元。無料枠で静的サイトをホスティング |

### 不採用とした技術

| 技術 | 不採用理由 |
|------|-----------|
| Python / FastAPI | ブラウザ完結により不要 |
| rembg | サーバー必須のMLライブラリ。@imglyで代替 |
| Pillow | Python画像処理。Canvas APIで代替 |
| Docker / Docker Compose | サーバー不要のため不要 |
| remove.bg API | バッチ処理で課金が高額になる |
| Flux (画像生成AI) | 背景画像はユーザーが用意する前提 |

---

## 3. 画像処理パイプライン

```
商品写真 (File)
    │
    ▼
┌──────────────────────┐
│ 1. 入力バリデーション   │  MIMEタイプ + サイズチェック
│    (20MB以下, 画像形式) │  JPEG / PNG / WebP
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 2. 背景除去            │  @imgly/background-removal
│    (ブラウザ内ML)      │  → RGBA透過画像 (ImageData)
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 3. 背景画像合成        │  Canvas API
│                       │  背景画像の上に商品を配置
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 4. ソフトシャドウ追加   │  Canvas API
│    (ON/OFF)           │  商品下部にぼかし影を描画
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 5. リフレクション追加   │  Canvas API
│    (ON/OFF)           │  商品下部の反転+フェードアウト
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ 6. リサイズ + 出力     │  Canvas API
│                       │  指定サイズにリサイズ → JPG Blob
└──────────┬───────────┘
           │
           ▼
    出力画像 (Blob → download)
```

---

## 4. フロントエンド設計

### 4.1 ディレクトリ構成

```
frontend/
├── app/
│   ├── layout.tsx              # RootLayout
│   ├── page.tsx                # メインページ
│   └── globals.css             # Tailwind + カスタムスタイル
├── components/
│   ├── ui/                     # shadcn/ui コンポーネント
│   │   ├── button.tsx
│   │   ├── slider.tsx
│   │   ├── card.tsx
│   │   ├── progress.tsx
│   │   └── toast.tsx
│   ├── ImageUploader.tsx       # 商品写真 D&D アップロード
│   ├── BackgroundUploader.tsx  # 背景画像アップロード
│   ├── ControlPanel.tsx        # 設定パネル（影・反射・サイズ）
│   ├── PreviewPanel.tsx        # Before/After プレビュー
│   └── BatchPanel.tsx          # バッチ進捗 + ZIP DL
├── lib/
│   ├── processing/
│   │   ├── pipeline.ts         # 処理パイプライン統合
│   │   ├── background-removal.ts  # @imgly ラッパー
│   │   ├── compose.ts          # Canvas 背景合成
│   │   ├── shadow.ts           # Canvas ソフトシャドウ
│   │   ├── reflection.ts       # Canvas リフレクション
│   │   └── resize.ts           # Canvas リサイズ + 出力
│   ├── batch.ts                # バッチ処理ロジック
│   ├── zip.ts                  # JSZip ラッパー
│   └── utils.ts                # cn() 等のユーティリティ
├── hooks/
│   ├── useProcessing.ts        # 単一画像処理
│   ├── useBatch.ts             # バッチ処理 + 進捗管理
│   └── useBackgroundImage.ts   # 背景画像の管理
├── types/
│   └── index.ts                # 型定義
├── __tests__/
│   ├── lib/processing/         # パイプラインのユニットテスト
│   ├── hooks/                  # hooks のテスト
│   └── components/             # コンポーネントのテスト
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vitest.config.ts
└── playwright.config.ts
```

### 4.2 コンポーネントツリー

```
app/page.tsx (HomePage)
├── <Header />
├── <ImageUploader />           # 商品写真アップロード + サムネイル
├── <PreviewPanel />            # Before/After プレビュー + DLボタン
├── <BatchPanel />              # バッチ進捗 + ZIP DLボタン
└── <ControlPanel />            # サイドバー (sticky)
    ├── <BackgroundUploader />  # 背景画像アップロード
    ├── <ShadowSettings />      # 影 ON/OFF + 透明度
    ├── <ReflectionSettings />  # 反射 ON/OFF
    ├── <OutputSettings />      # 出力サイズ指定
    └── <ProcessButton />       # 処理実行 / 一括処理
```

### 4.3 状態管理

```typescript
// メイン状態（page.tsx）
interface AppState {
  // 商品写真
  productFiles: UploadedFile[];

  // 背景画像
  backgroundImage: HTMLImageElement | null;

  // 処理設定
  options: ProcessingOptions;

  // 単一処理
  processing: boolean;
  resultUrl: string | null;
  processingTime: number | null;

  // バッチ処理
  batchProgress: BatchProgress | null;
}

interface ProcessingOptions {
  shadowEnabled: boolean;
  shadowOpacity: number;        // 0.0 - 0.8
  reflectionEnabled: boolean;
  outputWidth: number | null;   // null = 元サイズ
  outputHeight: number | null;
}

interface BatchProgress {
  total: number;
  completed: number;
  failed: number;
  errors: Array<{ file: string; error: string }>;
  status: "processing" | "completed";
  zipBlob: Blob | null;
}
```

useState + useCallback で管理。複雑化した場合は useReducer に移行。

---

## 5. 画像処理モジュール設計

### 5.1 背景除去 (`lib/processing/background-removal.ts`)

```typescript
import { removeBackground } from "@imgly/background-removal";

export async function removeProductBackground(
  imageBlob: Blob
): Promise<Blob> {
  // @imgly でブラウザ内ML推論
  // 戻り値: 透過PNG Blob
}
```

- 初回呼び出し時にモデル (~40MB) を自動ダウンロード
- 2回目以降はブラウザキャッシュから読み込み
- WebAssembly + WebGL で推論実行

### 5.2 背景合成 (`lib/processing/compose.ts`)

```typescript
export function composeOnBackground(
  product: ImageData,      // 背景除去済み商品画像
  background: HTMLImageElement,  // ユーザー指定の背景画像
  outputWidth: number,
  outputHeight: number
): ImageData {
  // Canvas API で背景の上に商品を中央配置
}
```

### 5.3 ソフトシャドウ (`lib/processing/shadow.ts`)

```typescript
export function addSoftShadow(
  ctx: CanvasRenderingContext2D,
  productBounds: { x: number; y: number; width: number; height: number },
  opacity: number
): void {
  // 商品下部に楕円形のぼかし影を描画
  // ctx.filter = `blur(${blurRadius}px)` で Gaussian blur
}
```

### 5.4 リフレクション (`lib/processing/reflection.ts`)

```typescript
export function addReflection(
  ctx: CanvasRenderingContext2D,
  productImage: ImageData,
  productBounds: { x: number; y: number; width: number; height: number }
): void {
  // 商品下部の一部を垂直反転
  // グラデーションマスクでフェードアウト
}
```

---

## 6. バッチ処理設計

### 6.1 処理フロー

```
商品写真 [File1, File2, ..., FileN]
    │
    ▼
逐次処理ループ:
  for each file:
    1. 背景除去 (@imgly)
    2. 背景合成 + 影 + 反射 (Canvas)
    3. リサイズ + JPG変換
    4. 結果を JSZip に追加
    5. 進捗更新 (completed++)
    │
    ▼ エラー時: errors に追加して次のファイルへ
    │
全完了
    │
    ▼
JSZip.generateAsync() → Blob → ダウンロード
```

### 6.2 メモリ管理

- 画像は1枚ずつ処理し、処理完了後に参照を解放
- Canvas は使い回し（毎回新規作成しない）
- Blob URL は使用後に `URL.revokeObjectURL()` で解放

---

## 7. デプロイ設計

### Vercel（無料枠）

```
GitHub Push
    │
    ▼
Vercel Auto Deploy
    │
    ├── next build (SSG)
    ├── 静的ファイル → Vercel CDN
    └── プレビューデプロイ（PRごと）
```

- SSG（Static Site Generation）でビルド
- 画像処理はすべてクライアント側なのでServerless不要
- カスタムドメイン設定可能（無料）

---

## 8. エラーハンドリング

| エラー種別 | 対応 |
|-----------|------|
| 非画像ファイルのアップロード | MIMEタイプチェックでブロック。toast通知 |
| 20MB超のファイル | サイズチェックでブロック。toast通知 |
| @imgly背景除去の失敗 | エラーメッセージをtoastで表示。バッチ時はスキップして継続 |
| Canvas処理エラー | try-catchでキャッチ。バッチ時はスキップして継続 |
| メモリ不足 | バッチ処理中に逐次解放で予防 |
| ブラウザ非対応 | 初回表示時にWebAssembly対応チェック。非対応なら警告表示 |

---

## 変更履歴

| 日付 | バージョン | 変更内容 |
|------|-----------|---------|
| 2026-02-10 | 1.0 | 初版作成（Python Backend構成） |
| 2026-02-10 | 2.0 | ブラウザ完結アーキテクチャに全面改訂。Backend廃止 |
