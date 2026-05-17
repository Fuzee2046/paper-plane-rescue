import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "纸飞机急救员",
  description: "一个用于黑客松演示的 3D 航空救援任务网页 Demo。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
