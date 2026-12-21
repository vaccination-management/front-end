"use client";

import { useEffect, useRef, useState } from "react";
import { isoDateFromToday } from "./validation";

export function useTodayIso(offsetDays = 0): string | undefined {
  const [value, setValue] = useState<string>();
  useEffect(() => {
    const timer = setTimeout(() => setValue(isoDateFromToday(offsetDays)), 0);
    return () => clearTimeout(timer);
  }, [offsetDays]);
  return value;
}

export function useDefaultToday(currentValue: string, apply: (today: string) => void) {
  const today = useTodayIso();
  const applied = useRef(false);
  useEffect(() => {
    if (!today || applied.current) return;
    applied.current = true;
    if (!currentValue) apply(today);
  }, [today, currentValue, apply]);
}
