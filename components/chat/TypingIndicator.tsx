"use client";

export function TypingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="KAYA is thinking"
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200"
    >
      <span className="sr-only">KAYA is thinking</span>
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 motion-safe:animate-pulse" />
      <span
        className="h-1.5 w-1.5 rounded-full bg-cyan-300 motion-safe:animate-pulse"
        style={{ animationDelay: "150ms" }}
      />
      <span
        className="h-1.5 w-1.5 rounded-full bg-violet-300 motion-safe:animate-pulse"
        style={{ animationDelay: "300ms" }}
      />
      <span className="ml-1 text-[11px] font-medium tracking-wide text-emerald-200/90">
        Thinking
      </span>
    </div>
  );
}
