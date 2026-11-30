"use client";

import dynamic from "next/dynamic";
import { useMediaQuery, useWebGLSupport } from "@/hooks/useBrowserCapabilities";
import { CursorGlow } from "./CursorGlow";

const EmeraldHorizonBackground = dynamic(
  () =>
    import("@/src/shaders/emerald-horizon/EmeraldHorizonBackground").then(
      (mod) => mod.EmeraldHorizonBackground,
    ),
  { ssr: false },
);

export function EmeraldBackground() {
  const webglSupported = useWebGLSupport();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#020305]"
    >
      {webglSupported ? (
        <div className="absolute inset-0 opacity-95">
          <EmeraldHorizonBackground
            speed={reducedMotion ? 0 : 1.0}
            waveScale={1.0}
            variation={1.0}
            hue={0}
            glow={1.0}
            vignette={1.0}
          />
        </div>
      ) : (
        /* Graceful fallback when WebGL is unavailable */
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 70% at 50% 105%, rgba(16, 185, 129, 0.36) 0%, rgba(6, 182, 212, 0.14) 32%, rgba(2, 4, 6, 0.98) 70%)",
          }}
        />
      )}
      <CursorGlow />
      {/* Subtle top-to-bottom dark gradient so text contrast stays crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(3, 4, 6, 0.72) 0%, rgba(3, 4, 6, 0.25) 45%, rgba(3, 4, 6, 0.38) 100%)",
        }}
      />
    </div>
  );
}
