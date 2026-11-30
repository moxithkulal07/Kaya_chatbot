"use client";

import Link from "next/link";
import { Home, Menu, PanelLeftOpen } from "lucide-react";
import type { ProviderId, ProviderPublicInfo } from "@/lib/ai/types";
import { HeroGlobe } from "@/components/hero/HeroGlobe";
import { ModelSelector } from "./ModelSelector";

type ChatHeaderProps = {
  desktopCollapsed: boolean;
  onExpandDesktop: () => void;
  onOpenMobile: () => void;
  providers: ProviderPublicInfo[];
  providersLoading: boolean;
  selectedProvider: ProviderId;
  selectedModel: string;
  isStreaming: boolean;
  onSelectModel: (provider: ProviderId, model: string) => void;
};

export function ChatHeader({
  desktopCollapsed,
  onExpandDesktop,
  onOpenMobile,
  providers,
  providersLoading,
  selectedProvider,
  selectedModel,
  isStreaming,
  onSelectModel,
}: ChatHeaderProps) {
  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#040609]/75 px-3 backdrop-blur-xl sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        {/* Mobile drawer trigger */}
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open conversations"
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/10 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Desktop expand sidebar trigger */}
        {desktopCollapsed && (
          <button
            type="button"
            onClick={onExpandDesktop}
            aria-label="Expand sidebar"
            className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/10 lg:inline-flex"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <div className="flex items-center gap-2">
          <HeroGlobe size="compact" className="hidden sm:block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-[0.2em] text-white">
                KAYA
              </span>
              <span className="hidden rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[10px] font-medium text-violet-200 sm:inline">
                AI
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ModelSelector
          providers={providers}
          loading={providersLoading}
          selectedProvider={selectedProvider}
          selectedModel={selectedModel}
          disabled={isStreaming}
          onSelect={onSelectModel}
        />

        <Link
          href="/"
          aria-label="Back to KAYA Home"
          className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span className="hidden md:inline">Home</span>
        </Link>
      </div>
    </header>
  );
}
