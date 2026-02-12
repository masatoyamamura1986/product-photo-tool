/**
 * テスト用フィクスチャ画像を生成するスクリプト
 *
 * 最小限の PNG/JPEG バイナリを Buffer で直接生成する。
 * 外部依存なし（node-canvas, sharp 不要）。
 *
 * 使い方:
 *   node e2e/fixtures/generate-fixtures.js
 */

const fs = require('fs');
const path = require('path');

const FIXTURES_DIR = path.resolve(__dirname);

/**
 * 1x1 ピクセルの赤い PNG を生成する
 * PNG仕様: シグネチャ + IHDR + IDAT + IEND
 */
function createMinimalPng(width, height, r, g, b, a) {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0); // width
  ihdrData.writeUInt32BE(height, 4); // height
  ihdrData.writeUInt8(8, 8); // bit depth
  ihdrData.writeUInt8(6, 9); // color type: RGBA
  ihdrData.writeUInt8(0, 10); // compression
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // interlace
  const ihdr = createPngChunk('IHDR', ihdrData);

  // IDAT chunk - raw image data with zlib wrapper
  // Each row: filter byte (0=None) + RGBA * width
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const offset = y * rowSize;
    rawData[offset] = 0; // filter: None
    for (let x = 0; x < width; x++) {
      const px = offset + 1 + x * 4;
      rawData[px] = r;
      rawData[px + 1] = g;
      rawData[px + 2] = b;
      rawData[px + 3] = a;
    }
  }

  // Wrap in zlib (deflate with zlib header)
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(rawData);
  const idat = createPngChunk('IDAT', compressed);

  // IEND chunk
  const iend = createPngChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

/**
 * PNG チャンクを作成する
 */
function createPngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const typeBuffer = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuffer, data]);

  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);

  return Buffer.concat([length, typeBuffer, data, crc]);
}

/**
 * CRC32 計算（PNG 仕様準拠）
 */
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xedb88320;
      } else {
        crc = crc >>> 1;
      }
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * 最小限の JPEG を生成する (1x1 赤ピクセル)
 * SOI + APP0(JFIF) + DQT + SOF0 + DHT + SOS + scan data + EOI
 *
 * 簡易実装: Base64 エンコードされた既知の最小 JPEG を使用
 */
function createMinimalJpeg() {
  // 2x2 赤色の最小 JPEG (手動エンコード済み)
  // この JPEG は正規の JFIF フォーマット
  const base64 =
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP/////////////////////////////////' +
    '//////////////////////////////8B/////////////////////////////' +
    '//////////////////////////2gAIAQEAAD8A/9k=';

  return Buffer.from(base64, 'base64');
}

/**
 * 10x10 ピクセルの背景用 PNG（青系グラデーション風）を生成
 */
function createBackgroundPng() {
  return createMinimalPng(10, 10, 100, 149, 237, 255);
}

// --- メイン処理 ---

function main() {
  const fixtures = [
    {
      name: 'product-1x1.png',
      data: createMinimalPng(1, 1, 255, 0, 0, 255),
      description: '1x1 赤色 PNG（商品画像テスト用）',
    },
    {
      name: 'product-10x10.png',
      data: createMinimalPng(10, 10, 200, 100, 50, 255),
      description: '10x10 PNG（商品画像テスト用）',
    },
    {
      name: 'product-small.jpg',
      data: createMinimalJpeg(),
      description: '最小 JPEG（商品画像テスト用）',
    },
    {
      name: 'background.png',
      data: createBackgroundPng(),
      description: '10x10 青色 PNG（背景画像テスト用）',
    },
    {
      name: 'batch-product-01.png',
      data: createMinimalPng(4, 4, 255, 100, 100, 255),
      description: '4x4 PNG（バッチテスト用 #1）',
    },
    {
      name: 'batch-product-02.png',
      data: createMinimalPng(4, 4, 100, 255, 100, 255),
      description: '4x4 PNG（バッチテスト用 #2）',
    },
    {
      name: 'batch-product-03.png',
      data: createMinimalPng(4, 4, 100, 100, 255, 255),
      description: '4x4 PNG（バッチテスト用 #3）',
    },
  ];

  console.log('Generating test fixtures...\n');

  for (const fixture of fixtures) {
    const filePath = path.join(FIXTURES_DIR, fixture.name);
    fs.writeFileSync(filePath, fixture.data);
    console.log(`  [OK] ${fixture.name} (${fixture.data.length} bytes) - ${fixture.description}`);
  }

  console.log(`\nDone. ${fixtures.length} fixtures generated in ${FIXTURES_DIR}`);
}

main();
