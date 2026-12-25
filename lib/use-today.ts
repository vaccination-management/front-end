"use client";

import { useEffect, useRef, useState } from "react";
import { isoDateFromToday, nextHourIsoDateTime, nowIsoDateTime } from "./validation";

export function useClientValue<T>(compute: () => T): T | undefined {
  const computeRef = useRef(compute);
  const [value, setValue] = useState<T>();
  useEffect(() => {
    const timer = setTimeout(() => setValue(computeRef.current()), 0);
    return () => clearTimeout(timer);
  }, []);
  return value;
}

export function useTodayIso(offsetDays = 0): string | undefined {
  return useClientValue(() => isoDateFromToday(offsetDays));
}

export function useNowIsoDateTime(): string | undefined {
  return useClientValue(nowIsoDateTime);
}

export function useDefaultToday(
  currentValue: string,
  apply: (value: string) => void,
  kind: "date" | "datetime" | "now" = "date",
  /** For kind "date": days from today, e.g. -29 for the start of the last 30 days. */
  offsetDays = 0,
) {
  const defaultValue = useClientValue(() =>
    kind === "date" ? isoDateFromToday(offsetDays) : kind === "now" ? nowIsoDateTime() : nextHourIsoDateTime(),
  );
  const applied = useRef(false);
  useEffect(() => {
    if (!defaultValue || applied.current) return;
    applied.current = true;
    if (!currentValue) apply(defaultValue);
  }, [defaultValue, currentValue, apply]);
}
