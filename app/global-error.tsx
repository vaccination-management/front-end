"use client";

import "./globals.css";
import { RouteError } from "@/components/errors/route-error";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans antialiased">
        <title>Đã có lỗi xảy ra</title>
        <RouteError error={error} retry={retry} homeHref="/" homeLabel="Về trang chủ" />
      </body>
    </html>
  );
}
