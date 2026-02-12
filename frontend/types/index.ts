/** 画像処理パイプラインのオプション */
export interface ProcessingOptions {
  /** リフレクション ON/OFF */
  reflectionEnabled: boolean;
  /** 出力幅 (null = 元サイズ) */
  outputWidth: number | null;
  /** 出力高さ (null = 元サイズ) */
  outputHeight: number | null;
}

/** ProcessingOptions のデフォルト値 */
export const DEFAULT_PROCESSING_OPTIONS: ProcessingOptions = {
  reflectionEnabled: false,
  outputWidth: null,
  outputHeight: null,
};

/** バッチ処理の進捗状態 */
export interface BatchProgress {
  /** 処理対象の総数 */
  total: number;
  /** 処理完了数 */
  completed: number;
  /** 処理失敗数 */
  failed: number;
  /** エラー詳細リスト */
  errors: BatchError[];
  /** 処理状態 */
  status: 'processing' | 'completed';
  /** 生成されたZIP Blob (完了時のみ) */
  zipBlob: Blob | null;
}

/** バッチ処理のエラー情報 */
export interface BatchError {
  /** ファイル名 */
  file: string;
  /** エラーメッセージ */
  error: string;
}

/** アップロードされた画像ファイル */
export interface UploadedFile {
  /** ユニークID */
  id: string;
  /** 元のFileオブジェクト */
  file: File;
  /** プレビュー用 Object URL */
  preview: string;
}

/** 画像処理パイプラインの結果 */
export interface ProcessingResult {
  /** 処理済み画像の Blob */
  blob: Blob;
  /** 処理済み画像の Object URL */
  url: string;
  /** 処理時間 (ms) */
  processingTime: number;
}

/** 入力バリデーションの定数 */
export const UPLOAD_CONSTRAINTS = {
  /** 最大ファイルサイズ (bytes): 20MB */
  MAX_FILE_SIZE: 20 * 1024 * 1024,
  /** 許可するMIMEタイプ */
  ACCEPTED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
  /** 許可する拡張子 */
  ACCEPTED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.webp'] as const,
} as const;
