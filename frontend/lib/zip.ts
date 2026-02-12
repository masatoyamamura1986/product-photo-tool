import JSZip from 'jszip';

export interface ZipEntry {
  name: string;
  blob: Blob;
}

export async function generateZip(files: ZipEntry[]): Promise<Blob> {
  if (files.length === 0) {
    throw new Error('ZIPに追加するファイルがありません');
  }

  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.name, file.blob);
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
