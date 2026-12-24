"use client";

import { RouteError } from "@/components/errors/route-error";

export default function PublicError({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} homeHref="/" homeLabel="Về trang chủ" />;
}
