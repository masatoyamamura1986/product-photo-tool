# 📸 Product Photo Retouch Tool

EC商品写真の白抜き・背景合成・レタッチ Web アプリ

## 機能

- **背景除去**: rembg (AI/U2-Net) による高精度な白抜き
- **背景合成**: 純白 / グラデーション / リフレクション / カスタムカラー
- **影追加**: ソフトシャドウ / 映り込み（リフレクション）
- **色補正**: 明るさ・コントラスト・彩度・色温度
- **一括処理**: 数百枚を一括処理 → ZIP ダウンロード
- **プリセット**: ブランドごとの設定を保存・適用

## セットアップ

### 必要環境

- Python 3.11+
- Node.js 18+
- macOS (Apple Silicon 推奨) or Linux

### Backend

```bash
cd backend

# 仮想環境を作成
python3 -m venv venv
source venv/bin/activate

# 依存パッケージをインストール
pip install -r requirements.txt

# サーバー起動
uvicorn main:app --reload --port 8000
```

> ⚠️ 初回の画像処理時に rembg が AI モデル (~170MB) を自動ダウンロードします

### Frontend

```bash
cd frontend

# 依存パッケージをインストール
npm install

# 開発サーバー起動
npm run dev
```

→ http://localhost:3000 でアクセス

## 使い方

### 1枚ずつ処理

1. 「1枚ずつ処理」モードを選択
2. 画像をドラッグ&ドロップ
3. 右パネルで背景・影・色補正を設定
4. 「処理実行」をクリック
5. 結果を確認してダウンロード

### 一括処理

1. 「一括処理」モードを選択
2. 複数画像をまとめてアップロード
3. プリセットまたは手動で設定
4. 「一括処理開始」をクリック
5. 完了後「ZIP ダウンロード」

## API ドキュメント

Backend 起動後、以下で OpenAPI ドキュメントを確認できます:

http://localhost:8000/docs

## 技術スタック

| レイヤー | 技術 |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python 3.11+ |
| 背景除去 | rembg (U2-Net) |
| 画像処理 | Pillow, NumPy |

## License

MIT
