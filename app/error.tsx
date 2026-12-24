"use client";

import { RouteError } from "@/components/errors/route-error";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-screen flex-1 flex-col bg-slate-50">
      <RouteError error={error} retry={retry} homeHref="/" homeLabel="Về trang chủ" />
    </main>
  );
}
