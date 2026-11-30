"use client";

import { useEffect, useRef } from "react";
import { usePointerPosition } from "@/hooks/usePointerPosition";

/**
 * Lightweight pointer-reactive cyan-emerald light response layered over
 * EmeraldHorizonBackground without modifying its original shader.
 */
export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const { targetRef, isTouchDevice } = usePointerPosition();

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches || isTouchDevice) {
      el.style.setProperty("--cursor-x", "50%");
      el.style.setProperty("--cursor-y", "78%");
      el.style.setProperty("--cursor-opacity", "0.55");
      return undefined;
    }

    let currentX = 0.5;
    let currentY = 0.78;
    let currentOpacity = 0.45;
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      if (document.hidden) return;

      const target = targetRef.current;
      const targetX = target.active
        ? Math.min(0.95, Math.max(0.05, (target.x + 1) * 0.5))
        : 0.5;
      const targetY = target.active
        ? Math.min(0.95, Math.max(0.05, (target.y + 1) * 0.5))
        : 0.78;
      const targetOpacity = target.active ? 0.85 : 0.45;

      // Smooth exponential interpolation
      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;
      currentOpacity += (targetOpacity - currentOpacity) * 0.05;

      el.style.setProperty("--cursor-x", `${(currentX * 100).toFixed(2)}%`);
      el.style.setProperty("--cursor-y", `${(currentY * 100).toFixed(2)}%`);
      el.style.setProperty("--cursor-opacity", currentOpacity.toFixed(3));

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isTouchDevice, targetRef]);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
      style={{
        opacity: "var(--cursor-opacity, 0.5)",
        background:
          "radial-gradient(520px circle at var(--cursor-x, 50%) var(--cursor-y, 78%), rgba(34, 211, 238, 0.14), rgba(16, 185, 129, 0.08) 42%, transparent 74%)",
      }}
    />
  );
}
