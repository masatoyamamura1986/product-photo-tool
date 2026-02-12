const path = require('path');

const onnxDir = path.resolve(__dirname, 'node_modules/onnxruntime-web/dist');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['onnxruntime-web'],
  },
  webpack: (config, { isServer }) => {
    // onnxruntime-web の ESM (.mjs) ファイルが import.meta.url を含み、
    // Next.js 14 の Terser がビルドエラーになる問題の対策:
    // 全エントリポイントを CJS (.js) バージョンに強制する
    // ※ サーバー・クライアント両方に適用
    config.resolve.alias = {
      ...config.resolve.alias,
      'onnxruntime-web/webgpu': path.join(onnxDir, 'ort.webgpu.min.js'),
      'onnxruntime-web/wasm': path.join(onnxDir, 'ort.wasm.min.js'),
      'onnxruntime-web/all': path.join(onnxDir, 'ort.all.min.js'),
      'onnxruntime-web': path.join(onnxDir, 'ort.min.js'),
    };

    if (!isServer) {
      // Node.js モジュールのブラウザ向けフォールバック
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    // .wasm ファイルを asset/resource として扱う
    config.module.rules.push({
      test: /\.wasm$/,
      type: 'asset/resource',
    });

    return config;
  },
};

module.exports = nextConfig;
