"use client";

import { RouteError } from "@/components/errors/route-error";

export default function CustomerError({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} homeHref="/profile" homeLabel="Về hồ sơ của tôi" />;
}
