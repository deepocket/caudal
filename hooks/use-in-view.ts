"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** True while the element is on screen; demos only animate when someone can see them. */
export function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView] as const;
}

/**
 * A demo that shows itself once: it walks from step 0 to `last` while it is on
 * screen and rests there. Any touch by the visitor (`go`) takes over for good,
 * so it never moves under their hand. With reduced motion it starts at rest.
 */
export function useScript(last: number, intervalMs: number, threshold = 0.45) {
  const [ref, inView] = useInView<HTMLDivElement>(threshold);
  const reducedMotion = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const playing = auto && inView && !reducedMotion && step < last;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setStep((current) => current + 1), intervalMs);
    return () => window.clearTimeout(timer);
  }, [playing, step, intervalMs]);

  return {
    ref,
    playing,
    step: auto && reducedMotion ? last : step,
    go: (next: number) => {
      setAuto(false);
      setStep(next);
    },
    replay: () => {
      setAuto(true);
      setStep(0);
    },
  };
}

/** A number that rolls to its new value instead of jumping. */
export function useRollingNumber(value: number, durationMs = 450) {
  const reducedMotion = usePrefersReducedMotion();
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reducedMotion ? 1 : Math.min(1, (now - start) / durationMs);
      current.current = t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reducedMotion]);

  return shown;
}
