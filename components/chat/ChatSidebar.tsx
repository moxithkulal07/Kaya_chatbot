"use client";

import {
  Check,
  MessageSquare,
  PanelLeftClose,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Conversation } from "@/types/chat";

type ChatSidebarProps = {
  conversations: Conversation[];
  activeId: string | null;
  desktopCollapsed: boolean;
  mobileOpen: boolean;
  disabled?: boolean;
  onToggleDesktop: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
};

function SidebarContent({
  conversations,
  activeId,
  disabled,
  showCollapseDesktop,
  onToggleDesktop,
  onCloseMobile,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
}: Omit<ChatSidebarProps, "desktopCollapsed" | "mobileOpen"> & {
  showCollapseDesktop?: boolean;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setDraftTitle(conv.title);
  };

  const commitRename = (id: string) => {
    if (draftTitle.trim()) {
      onRenameConversation(id, draftTitle);
    }
    setEditingId(null);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-3.5 py-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          disabled={disabled}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-100 transition-all hover:border-emerald-300/60 hover:bg-emerald-500/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          <span>New Chat</span>
        </button>

        {showCollapseDesktop ? (
          <button
            type="button"
            onClick={onToggleDesktop}
            aria-label="Collapse sidebar"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close conversation drawer"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="kaya-scroll flex-1 overflow-y-auto px-2.5 py-3">
        <p className="px-2 pb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
          Conversations
        </p>

        <ul className="space-y-1">
          {conversations.map((conv) => {
            const isActive = conv.id === activeId;
            const isEditing = editingId === conv.id;

            return (
              <li
                key={conv.id}
                className={`group flex items-center gap-1 rounded-xl border px-2 py-1.5 transition-colors ${
                  isActive
                    ? "border-emerald-400/30 bg-emerald-500/12 text-white"
                    : "border-transparent text-zinc-300 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitRename(conv.id);
                    }}
                    className="flex flex-1 items-center gap-1"
                  >
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                      aria-label="Rename conversation"
                      className="min-w-0 flex-1 rounded-lg border border-cyan-400/50 bg-[#05080c] px-2 py-1 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save conversation name"
                      className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-emerald-300 hover:bg-white/10"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        onCloseMobile();
                      }}
                      disabled={disabled}
                      className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left text-xs font-medium disabled:opacity-60"
                    >
                      <MessageSquare
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-emerald-300" : "text-zinc-500"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{conv.title}</span>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => startRename(conv)}
                        aria-label={`Rename ${conv.title}`}
                        className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteConversation(conv.id)}
                        disabled={disabled}
                        aria-label={`Delete ${conv.title}`}
                        className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function ChatSidebar(props: ChatSidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (props.mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!props.mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [props.mobileOpen]);

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Conversation history"
        className={`hidden shrink-0 border-r border-white/[0.08] bg-[#05070a]/75 backdrop-blur-xl transition-all duration-300 lg:block ${
          props.desktopCollapsed ? "w-0 overflow-hidden border-r-0" : "w-72"
        }`}
      >
        {!props.desktopCollapsed && (
          <SidebarContent {...props} showCollapseDesktop />
        )}
      </aside>

      {/* Mobile modal drawer using native <dialog> */}
      <dialog
        ref={dialogRef}
        aria-label="Conversation history drawer"
        onCancel={(e) => {
          e.preventDefault();
          props.onCloseMobile();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            props.onCloseMobile();
          }
        }}
        className="m-0 h-dvh max-h-dvh w-[min(82vw,300px)] max-w-none border-0 border-r border-white/10 bg-[#05070b]/95 p-0 text-white backdrop-blur-2xl backdrop:bg-black/65 backdrop:backdrop-blur-xs lg:hidden"
      >
        <SidebarContent {...props} />
      </dialog>
    </>
  );
}
