"use client";

import { Check, ChevronDown, Cpu, AlertCircle } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ProviderId, ProviderPublicInfo } from "@/lib/ai/types";

type ModelSelectorProps = {
  providers: ProviderPublicInfo[];
  loading: boolean;
  selectedProvider: ProviderId;
  selectedModel: string;
  disabled?: boolean;
  onSelect: (provider: ProviderId, model: string) => void;
};

export function ModelSelector({
  providers,
  loading,
  selectedProvider,
  selectedModel,
  disabled = false,
  onSelect,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const activeProvider = providers.find((p) => p.id === selectedProvider);
  const activeModelObj = activeProvider?.models.find(
    (m) => m.id === selectedModel,
  );
  const isAvailable = activeProvider?.configured ?? false;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled || loading}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Select AI provider and model"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-left text-xs transition-all duration-200 hover:border-emerald-400/40 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${
            loading
              ? "bg-zinc-400"
              : isAvailable
                ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                : "bg-amber-400"
          }`}
        />
        <span className="max-w-[140px] truncate font-medium text-white sm:max-w-[220px]">
          {loading
            ? "Loading models..."
            : activeModelObj?.label || selectedModel || "Select model"}
        </span>
        {activeProvider && (
          <span className="hidden text-xs text-zinc-400 sm:inline">
            · {activeProvider.name}
          </span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="dialog"
          aria-label="AI Provider and Model Switcher"
          className="kaya-glass-strong kaya-scroll absolute right-0 top-full z-50 mt-2 max-h-[70dvh] w-[min(92vw,340px)] overflow-y-auto rounded-2xl p-2 shadow-2xl"
        >
          <div className="px-2.5 py-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Switch AI Provider &amp; Model
          </div>

          <div className="space-y-2">
            {providers.map((provider) => (
              <div
                key={provider.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2"
              >
                <div className="flex items-center justify-between px-1.5 pb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Cpu className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>{provider.name}</span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      provider.configured
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {provider.configured ? "Ready" : "Not configured"}
                  </span>
                </div>

                {!provider.configured ? (
                  <p className="flex items-start gap-1.5 px-1.5 py-1 text-[11px] leading-snug text-zinc-400">
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/80"
                      aria-hidden="true"
                    />
                    <span>{provider.unavailableReason}</span>
                  </p>
                ) : (
                  <div className="space-y-1">
                    {provider.models.map((model) => {
                      const selected =
                        selectedProvider === provider.id &&
                        selectedModel === model.id;
                      return (
                        <button
                          key={model.id}
                          type="button"
                          onClick={() => {
                            onSelect(provider.id, model.id);
                            setOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? "border border-emerald-400/35 bg-emerald-500/15 text-white"
                              : "border border-transparent text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium">
                              {model.label}
                            </div>
                            {model.description && (
                              <div className="truncate text-[11px] text-zinc-400">
                                {model.description}
                              </div>
                            )}
                          </div>
                          {selected && (
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
