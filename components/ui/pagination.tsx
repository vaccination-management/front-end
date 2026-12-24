"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/icon";
import type { PageInfo } from "@/lib/api/paging";
import { formatNumber } from "@/lib/format";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/list-filters";

function pagesAround(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

const pageButton =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium tabular-nums transition";

export function Pagination({ info, label = "kết quả" }: { info: PageInfo; label?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = info.page + 1;
  const total = Math.max(1, info.totalPages);
  const from = info.totalElements === 0 ? 0 : info.page * info.size + 1;
  const to = Math.min(info.totalElements, (info.page + 1) * info.size);

  const hrefFor = (page: number) => {
    const params = new URLSearchParams(info.query);
    if (page <= 1) params.delete("page");
    else params.set("page", String(page));
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  function changeSize(size: string) {
    const params = new URLSearchParams(info.query);
    if (size === String(DEFAULT_PAGE_SIZE)) params.delete("size");
    else params.set("size", size);
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return (
    <nav
      aria-label="Phân trang"
      className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-3 text-slate-600">
        <span>
          <strong className="tabular-nums text-slate-900">
            {formatNumber(from)}–{formatNumber(to)}
          </strong>{" "}
          / {formatNumber(info.totalElements)} {label}
        </span>
        <label className="inline-flex items-center gap-2">
          <span className="text-slate-500">Mỗi trang</span>
          <select
            value={String(info.size)}
            onChange={(e) => changeSize(e.target.value)}
            className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-sm tabular-nums"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {pending && <Icon name="loader" className="size-4 animate-spin text-teal-700" />}
      </div>
      {total > 1 && (
        <div className="flex items-center gap-1">
          {current > 1 ? (
            <Link href={hrefFor(current - 1)} scroll={false} className={`${pageButton} text-slate-600 hover:bg-slate-100`} aria-label="Trang trước">
              <Icon name="chevronRight" className="size-4 rotate-180" />
            </Link>
          ) : (
            <span className={`${pageButton} text-slate-300`} aria-hidden="true">
              <Icon name="chevronRight" className="size-4 rotate-180" />
            </span>
          )}
          {pagesAround(current, total).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <Link
                key={p}
                href={hrefFor(p)}
                scroll={false}
                aria-current={p === current ? "page" : undefined}
                className={`${pageButton} ${p === current ? "bg-teal-700 text-white" : "text-slate-700 hover:bg-slate-100"}`}
              >
                {p}
              </Link>
            ),
          )}
          {current < total ? (
            <Link href={hrefFor(current + 1)} scroll={false} className={`${pageButton} text-slate-600 hover:bg-slate-100`} aria-label="Trang sau">
              <Icon name="chevronRight" className="size-4" />
            </Link>
          ) : (
            <span className={`${pageButton} text-slate-300`} aria-hidden="true">
              <Icon name="chevronRight" className="size-4" />
            </span>
          )}
        </div>
      )}
    </nav>
  );
}
