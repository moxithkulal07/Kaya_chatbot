"use client";

import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type MessageComposerProps = {
  isStreaming: boolean;
  disabled?: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
};

export function MessageComposer({
  isStreaming,
  disabled = false,
  onSend,
  onStop,
}: MessageComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea cleanly up to 180px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || isStreaming || disabled) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = value.trim().length > 0 && !isStreaming && !disabled;

  return (
    <div className="border-t border-white/[0.07] bg-[#030406]/65 px-3 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="mx-auto max-w-3xl"
      >
        <div className="kaya-glass-strong flex items-end gap-2 rounded-2xl p-2 transition-colors focus-within:border-emerald-400/45">
          <label htmlFor="kaya-chat-input" className="sr-only">
            Message KAYA
          </label>
          <textarea
            id="kaya-chat-input"
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask KAYA anything..."
            className="kaya-scroll max-h-[180px] min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none sm:text-[15px]"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generation"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/30"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span className="hidden sm:inline">Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/20 text-emerald-100 transition-all hover:border-emerald-300/70 hover:bg-emerald-500/30 hover:text-white disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-zinc-600"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-zinc-500">
          Press <kbd className="rounded bg-white/[0.06] px-1 py-0.5 text-zinc-400">Enter</kbd> to send,{" "}
          <kbd className="rounded bg-white/[0.06] px-1 py-0.5 text-zinc-400">Shift+Enter</kbd> for a new line.
        </p>
      </form>
    </div>
  );
}
