'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimateNumberOptions {
  durationMs?: number;
  easing?: (t: number) => number;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function useAnimatedNumber(target: number, { durationMs = 250, easing = easeOutCubic }: AnimateNumberOptions = {}) {
  const [value, setValue] = useState<number>(0);
  const prevRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const startValue = prevRef.current;
    const delta = target - startValue;
    if (delta === 0) return;

    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const t = Math.min(1, elapsed / durationMs);
      const eased = easing(t);
      setValue(startValue + delta * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        prevRef.current = target;
        startRef.current = 0;
        rafRef.current = null;
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      startRef.current = 0;
    };
  }, [target, durationMs, easing]);

  return value;
}


