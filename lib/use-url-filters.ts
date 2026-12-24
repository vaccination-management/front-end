"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const TEXT_DELAY_MS = 400;

export function useUrlFilters<F extends Record<string, string>>(initial: F, empty: F, textKeys: (keyof F)[] = []) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [filters, setFilters] = useState<F>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function navigate(next: F) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) params.set(key, value);
    const size = new URLSearchParams(window.location.search).get("size");
    if (size) params.set("size", size);
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  function apply(next: F, delayed: boolean) {
    setFilters(next);
    if (timer.current) clearTimeout(timer.current);
    if (delayed) timer.current = setTimeout(() => navigate(next), TEXT_DELAY_MS);
    else navigate(next);
  }

  function setFilter<K extends keyof F>(key: K, value: F[K]) {
    apply({ ...filters, [key]: value }, textKeys.includes(key));
  }

  const isDefault = (Object.keys(empty) as (keyof F)[]).every((k) => filters[k] === empty[k]);

  return { filters, setFilter, setFilters: (next: F) => apply(next, false), reset: () => apply(empty, false), isDefault, pending };
}

export function useSyncedList<T>(items: T[]) {
  const [list, setList] = useState(items);
  const [source, setSource] = useState(items);
  if (source !== items) {
    setSource(items);
    setList(items);
  }
  return [list, setList] as const;
}
