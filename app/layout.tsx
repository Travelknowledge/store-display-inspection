import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "门店陈列巡检任务系统",
  description: "一个面向总部管理员与门店店员的极速巡检任务 Demo。"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

