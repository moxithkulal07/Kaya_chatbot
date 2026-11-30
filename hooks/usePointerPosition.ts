"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "./useBrowserCapabilities";

export type PointerState = {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  active: boolean;
};

/**
 * Tracks normalized pointer coordinates smoothly without triggering React
 * re-renders on every mousemove event (consumers read via ref).
 */
export function usePointerPosition() {
  const targetRef = useRef<PointerState>({
    x: 0,
    y: 0,
    clientX: 0,
    clientY: 0,
    active: false,
  });
  const isTouchDevice = useMediaQuery("(pointer: coarse)");

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      targetRef.current = {
        x: (e.clientX / vw) * 2 - 1,
        y: (e.clientY / vh) * 2 - 1,
        clientX: e.clientX,
        clientY: e.clientY,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      targetRef.current = {
        ...targetRef.current,
        x: 0,
        y: 0,
        active: false,
      };
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return { targetRef, isTouchDevice };
}
