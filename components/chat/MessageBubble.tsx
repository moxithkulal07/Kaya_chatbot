"use client";

import { Check, Copy, RotateCcw, Sparkles, User } from "lucide-react";
import { useState } from "react";
import type { ChatMessage } from "@/types/chat";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { TypingIndicator } from "./TypingIndicator";

type MessageBubbleProps = {
  message: ChatMessage;
  isStreamingThis: boolean;
  isLastAssistant: boolean;
  canRegenerate: boolean;
  onRegenerate: () => void;
};

export function MessageBubble({
  message,
  isStreamingThis,
  isLastAssistant,
  canRegenerate,
  onRegenerate,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (isUser) {
    return (
      <div className="kaya-animate-enter flex justify-end">
        <div className="flex max-w-[88%] items-start gap-2.5 sm:max-w-[76%]">
          <div className="rounded-2xl rounded-tr-sm border border-emerald-400/25 bg-gradient-to-br from-emerald-500/20 via-emerald-500/12 to-cyan-500/15 px-4 py-3 text-sm leading-relaxed text-white shadow-[0_4px_24px_rgba(16,185,129,0.12)] sm:text-[15px]">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <div
            aria-hidden="true"
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
          >
            <User className="h-4 w-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="kaya-animate-enter flex justify-start">
      <div className="flex w-full max-w-[96%] items-start gap-3 sm:max-w-[86%]">
        <div
          aria-hidden="true"
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-400/40 bg-gradient-to-br from-violet-500/30 via-emerald-500/15 to-cyan-500/20 text-violet-200 shadow-[0_0_16px_rgba(168,85,247,0.3)]"
        >
          <Sparkles className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wide text-white">
              KAYA
            </span>
            {message.model && (
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                {message.model}
              </span>
            )}
          </div>

          <div className="kaya-glass rounded-2xl rounded-tl-sm px-4 py-3.5 sm:px-5 sm:py-4">
            {message.content ? (
              <MarkdownRenderer content={message.content} />
            ) : isStreamingThis ? (
              <TypingIndicator />
            ) : null}

            {isStreamingThis && message.content && (
              <div className="mt-3">
                <TypingIndicator />
              </div>
            )}
          </div>

          {!isStreamingThis && message.content && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy KAYA response"
                className="inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {isLastAssistant && canRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  aria-label="Regenerate response"
                  className="inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:border-violet-400/40 hover:bg-white/[0.08] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
