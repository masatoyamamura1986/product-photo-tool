import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product Photo Retouch Tool",
  description:
    "EC商品写真の背景除去・合成・レタッチツール。ブラウザ内で完結、サーバー送信なし。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background">
        {children}
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}
