"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery, useWebGLSupport } from "@/hooks/useBrowserCapabilities";

const GlobeCollection = dynamic(
  () =>
    import("@/src/shaders/globe/GlobeCollection").then(
      (mod) => mod.GlobeCollection,
    ),
  { ssr: false },
);

export type HeroGlobeProps = {
  size?: "hero" | "compact";
  className?: string;
};

/**
 * Interactive wrapper around the original ThreeUI Energy Orb (via GlobeCollection).
 * Adds smooth pointer-responsive tilt/parallax, drag inertia, hover glow,
 * reduced-motion handling, and a graceful WebGL fallback without modifying
 * the original EnergyOrb shader or renderer.
 */
export function HeroGlobe({ size = "hero", className = "" }: HeroGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tiltLayerRef = useRef<HTMLDivElement>(null);

  const webglReady = useWebGLSupport();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [hovered, setHovered] = useState(false);

  // Smooth spring/lerp state for pointer parallax and drag tilt
  const stateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetTx: 0,
    targetTy: 0,
    currRx: 0,
    currRy: 0,
    currTx: 0,
    currTy: 0,
    dragOffsetRx: 0,
    dragOffsetRy: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    if (reducedMotion) return undefined;

    let rafId = 0;

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const st = stateRef.current;

      if (st.dragging) {
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.dragOffsetRy = Math.max(-24, Math.min(24, st.dragOffsetRy + dx * 0.25));
        st.dragOffsetRx = Math.max(-24, Math.min(24, st.dragOffsetRx - dy * 0.25));
      }

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = (e.clientX / vw) * 2 - 1;
      const ny = (e.clientY / vh) * 2 - 1;

      const maxTilt = size === "hero" ? 9 : 12;
      const maxShift = size === "hero" ? 14 : 6;
      st.targetRy = nx * maxTilt;
      st.targetRx = -ny * maxTilt;
      st.targetTx = nx * maxShift;
      st.targetTy = ny * maxShift;
    };

    const handleWindowPointerLeave = () => {
      const st = stateRef.current;
      st.targetRx = 0;
      st.targetRy = 0;
      st.targetTx = 0;
      st.targetTy = 0;
    };

    const handleWindowPointerUp = () => {
      stateRef.current.dragging = false;
    };

    const tick = () => {
      rafId = 0;
      if (document.hidden) return;

      const st = stateRef.current;
      // Gently decay drag offset back to resting position when not dragging
      if (!st.dragging) {
        st.dragOffsetRx *= 0.94;
        st.dragOffsetRy *= 0.94;
      }

      const goalRx = st.targetRx + st.dragOffsetRx;
      const goalRy = st.targetRy + st.dragOffsetRy;

      st.currRx += (goalRx - st.currRx) * 0.08;
      st.currRy += (goalRy - st.currRy) * 0.08;
      st.currTx += (st.targetTx - st.currTx) * 0.08;
      st.currTy += (st.targetTy - st.currTy) * 0.08;

      if (tiltLayerRef.current) {
        tiltLayerRef.current.style.transform = `perspective(900px) translate3d(${st.currTx.toFixed(2)}px, ${st.currTy.toFixed(2)}px, 0) rotateX(${st.currRx.toFixed(2)}deg) rotateY(${st.currRy.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) rafId = requestAnimationFrame(tick);
      else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("pointermove", handleWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", handleWindowPointerUp);
    document.addEventListener("mouseleave", handleWindowPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", handleWindowPointerUp);
      document.removeEventListener("mouseleave", handleWindowPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion, size]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
  };

  const isHero = size === "hero";

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        stateRef.current.dragging = false;
      }}
      onPointerDown={handlePointerDown}
      className={`relative select-none ${
        isHero
          ? "h-[300px] w-[300px] sm:h-[380px] sm:w-[380px] lg:h-[460px] lg:w-[460px] cursor-grab active:cursor-grabbing"
          : "h-12 w-12 sm:h-14 sm:w-14 cursor-pointer"
      } ${className}`}
      style={{ touchAction: "pan-y" }}
      aria-label="KAYA interactive 3D energy orb"
    >
      {/* Ambient violet/cyan halo that responds subtly to hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full transition-all duration-500"
        style={{
          background: hovered
            ? "radial-gradient(circle, rgba(168, 85, 247, 0.34) 0%, rgba(34, 211, 238, 0.14) 48%, transparent 72%)"
            : "radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, rgba(16, 185, 129, 0.08) 50%, transparent 72%)",
          filter: isHero ? "blur(28px)" : "blur(10px)",
          transform: hovered ? "scale(1.07)" : "scale(1)",
        }}
      />

      <div
        ref={tiltLayerRef}
        className={`relative h-full w-full will-change-transform ${
          isHero ? "kaya-animate-float" : ""
        }`}
      >
        <div
          className="kaya-orb-mask relative h-full w-full overflow-hidden rounded-full transition-transform duration-500"
          style={{
            transform: hovered ? "scale(1.025)" : "scale(1)",
          }}
        >
          {webglReady ? (
            <GlobeCollection
              variant="energy-orb"
              speed={reducedMotion ? 0 : 1.0}
              scale={1.0}
              smokeScale={1.0}
              smokeStrength={1.0}
              smokeSpeed={1.0}
              hue={0}
              saturation={1.0}
              glow={hovered ? 1.12 : 1.0}
              starDensity={isHero ? 1.0 : 0.4}
              starSpeed={1.0}
              starSize={1.0}
              brightness={1.0}
              opacity={1.0}
            />
          ) : (
            /* Graceful WebGL fallback */
            <div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 38% 35%, #e9d5ff 0%, #9333ea 35%, #4c1d95 68%, #05030e 100%)",
                boxShadow: "inset 0 0 40px rgba(168, 85, 247, 0.65)",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
