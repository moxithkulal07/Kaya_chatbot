"use client";

import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ProviderId, ProviderPublicInfo } from "@/lib/ai/types";
import type { ChatErrorState, ChatMessage } from "@/types/chat";
import { MessageBubble } from "./MessageBubble";

const SUGGESTED_PROMPTS = [
  {
    title: "Explain a difficult concept simply.",
    prompt: "Explain quantum entanglement like I'm smart, just caffeinated-deprived.",
  },
  {
    title: "Help me debug my code.",
    prompt: "Help me debug a tricky bug—tell me what info you need from me first.",
  },
  {
    title: "Give me a creative project idea.",
    prompt: "Give me an original, weekend-sized coding or creative project idea.",
  },
  {
    title: "Teach me something interesting.",
    prompt: "Teach me one genuinely fascinating fact or mental model I probably don't know.",
  },
  {
    title: "Write something awesome.",
    prompt: "Write a short, witty sci-fi opening scene about an AI who refuses to be boring.",
  },
] as const;

type ChatMessagesProps = {
  messages: ChatMessage[];
  isStreaming: boolean;
  error: ChatErrorState | null;
  providers: ProviderPublicInfo[];
  selectedProvider: ProviderId;
  onSelectPrompt: (prompt: string) => void;
  onRegenerate: () => void;
  onRetryWithProvider: (provider: ProviderId, model: string) => void;
  onDismissError: () => void;
};

export function ChatMessages({
  messages,
  isStreaming,
  error,
  providers,
  selectedProvider,
  onSelectPrompt,
  onRegenerate,
  onRetryWithProvider,
  onDismissError,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastMessageContent = messages[messages.length - 1]?.content;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, lastMessageContent, error]);

  const lastAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  })();

  const alternativeProviders = providers.filter(
    (p) => p.configured && p.id !== selectedProvider,
  );

  return (
    <div className="kaya-scroll flex-1 overflow-y-auto px-3 py-6 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {messages.length === 0 ? (
          <div className="flex min-h-[55dvh] flex-col items-center justify-center py-8 text-center">
            <div
              aria-hidden="true"
              className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-violet-400/40 bg-gradient-to-br from-violet-500/30 via-emerald-500/15 to-cyan-500/25 shadow-[0_0_40px_rgba(168,85,247,0.4)]"
            >
              <Sparkles className="h-7 w-7 text-violet-200" />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium tracking-wider text-emerald-200 uppercase">
              <Sparkles className="h-3 w-3 text-emerald-300" aria-hidden="true" />
              Ready to chat
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Hey, I&apos;m KAYA.
            </h1>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">
              Your AI companion with brains, curiosity and a questionable sense
              of humour.
            </p>

            <div className="mt-8 grid w-full gap-2.5 sm:grid-cols-2">
              {SUGGESTED_PROMPTS.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onSelectPrompt(item.prompt)}
                  className={`kaya-glass group rounded-2xl p-4 text-left transition-all duration-200 hover:border-emerald-400/35 hover:bg-white/[0.06] ${
                    idx === SUGGESTED_PROMPTS.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="text-sm font-medium text-white group-hover:text-emerald-200">
                    {item.title}
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs text-zinc-400">
                    {item.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isStreamingThis={isStreaming && idx === messages.length - 1 && msg.role === "assistant"}
              isLastAssistant={idx === lastAssistantIndex}
              canRegenerate={!isStreaming}
              onRegenerate={onRegenerate}
            />
          ))
        )}

        {error && (
          <div
            role="alert"
            className="kaya-glass rounded-2xl border-rose-400/35 bg-rose-950/30 p-4 text-sm text-rose-100"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-300"
                aria-hidden="true"
              />
              <div className="flex-1 space-y-3">
                <p className="leading-relaxed">{error.message}</p>
                <div className="flex flex-wrap items-center gap-2">
                  {error.canRetry && (
                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-rose-300/35 bg-rose-500/20 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-rose-500/30"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </button>
                  )}

                  {alternativeProviders.map((alt) => (
                    <button
                      key={alt.id}
                      type="button"
                      onClick={() => onRetryWithProvider(alt.id, alt.defaultModel)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-100 transition-colors hover:bg-emerald-500/25"
                    >
                      Retry with {alt.name}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={onDismissError}
                    className="ml-auto text-xs text-zinc-400 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} className="h-1" />
      </div>
    </div>
  );
}
