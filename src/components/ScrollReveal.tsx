"use client";

import React, { useEffect, useRef, useState } from "react";

export type RevealPreset = "mask-up" | "card-rise" | "row-cascade" | "count-up";

interface ScrollRevealProps {
  children?: React.ReactNode;
  preset?: RevealPreset;
  delayMs?: number;
  className?: string;
  targetValue?: number;
  suffix?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScrollReveal({
  children,
  preset = "card-rise",
  delayMs = 0,
  className = "",
  targetValue = 0,
  suffix = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState<number>(targetValue);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const revealNow = () => {
      setVisible(true);
      setCount(targetValue);
    };

    const isInOrAboveViewport = () =>
      el.getBoundingClientRect().top < window.innerHeight * 1.15;

    if (prefersReducedMotion() || isInOrAboveViewport()) {
      const raf = requestAnimationFrame(revealNow);
      return () => cancelAnimationFrame(raf);
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || isInOrAboveViewport()) {
          revealNow();
          obs.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px 0px 0px" }
    );
    obs.observe(el);

    const onScrollOrHash = () => {
      if (isInOrAboveViewport()) {
        revealNow();
        obs.disconnect();
        window.removeEventListener("scroll", onScrollOrHash);
        window.removeEventListener("hashchange", onScrollOrHash);
      }
    };

    window.addEventListener("scroll", onScrollOrHash, { passive: true });
    window.addEventListener("hashchange", onScrollOrHash);

    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", onScrollOrHash);
      window.removeEventListener("hashchange", onScrollOrHash);
    };
  }, [targetValue]);

  useEffect(() => {
    if (!visible || preset !== "count-up") return;
    if (prefersReducedMotion() || targetValue === 0) {
      const raf = requestAnimationFrame(() => setCount(targetValue));
      return () => cancelAnimationFrame(raf);
    }

    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setCount(Math.round(eased * targetValue));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [visible, preset, targetValue]);

  if (preset === "count-up") {
    return (
      <div ref={ref} className={className}>
        {count}
        {suffix}
      </div>
    );
  }

  const presetStyle: React.CSSProperties =
    preset === "mask-up"
      ? {
          clipPath: visible ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
          transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 28px, 0)",
          opacity: visible ? 1 : 0,
          transitionProperty: "clip-path, transform, opacity",
          transitionDuration: "700ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          transitionDelay: `${delayMs}ms`,
        }
      : preset === "row-cascade"
        ? {
            transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 16px, 0)",
            opacity: visible ? 1 : 0,
            transitionProperty: "transform, opacity",
            transitionDuration: "460ms",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: `${delayMs}ms`,
          }
        : {
            transform: visible
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 32px, 0) scale(0.985)",
            opacity: visible ? 1 : 0,
            transitionProperty: "transform, opacity",
            transitionDuration: "650ms",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: `${delayMs}ms`,
          };

  return (
    <div ref={ref} style={presetStyle} className={className}>
      {children}
    </div>
  );
}
