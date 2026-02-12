import { removeBackground } from '@imgly/background-removal';

const EMPTY_BLOB_ERROR = '入力画像が空です';
const REMOVAL_ERROR_PREFIX = '背景除去に失敗しました: ';

export async function removeProductBackground(imageBlob: Blob): Promise<Blob> {
  if (imageBlob.size === 0) {
    throw new Error(EMPTY_BLOB_ERROR);
  }

  try {
    const result = await removeBackground(imageBlob);
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${REMOVAL_ERROR_PREFIX}${message}`);
  }
}
