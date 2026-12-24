"use client";

import { RouteError } from "@/components/errors/route-error";

export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteError error={error} retry={retry} homeHref="/dashboard" homeLabel="Về bảng điều khiển" />;
}
