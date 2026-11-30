"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ProviderId } from "@/lib/ai/types";
import {
  deriveConversationTitle,
  generateId,
  loadConversations,
  saveConversations,
} from "@/lib/chat/storage";
import type { ChatMessage, Conversation } from "@/types/chat";

function createEmptyConversation(
  provider?: ProviderId,
  model?: string,
): Conversation {
  const now = Date.now();
  return {
    id: generateId(),
    title: "New Chat",
    createdAt: now,
    updatedAt: now,
    messages: [],
    provider,
    model,
  };
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const stored = loadConversations();
      if (stored.length > 0) {
        setConversations(stored);
        setActiveId(stored[0].id);
      } else {
        const initial = createEmptyConversation();
        setConversations([initial]);
        setActiveId(initial.id);
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveConversations(conversations);
  }, [conversations, hydrated]);

  const activeConversation = useMemo(() => {
    if (!activeId) return conversations[0] ?? null;
    return conversations.find((c) => c.id === activeId) ?? conversations[0] ?? null;
  }, [conversations, activeId]);

  const createNewChat = useCallback(
    (provider?: ProviderId, model?: string) => {
      const next = createEmptyConversation(provider, model);
      setConversations((prev) => [next, ...prev]);
      setActiveId(next.id);
      return next;
    },
    [],
  );

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const renameConversation = useCallback((id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, title: trimmed, updatedAt: Date.now() } : c,
      ),
    );
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== id);
        if (remaining.length === 0) {
          const fresh = createEmptyConversation();
          setActiveId(fresh.id);
          return [fresh];
        }
        if (activeId === id) {
          setActiveId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeId],
  );

  const setConversationMessages = useCallback(
    (
      id: string,
      updater: (prevMessages: ChatMessage[]) => ChatMessage[],
      meta?: { provider?: ProviderId; model?: string },
    ) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const nextMessages = updater(c.messages);
          const firstUser = nextMessages.find((m) => m.role === "user");
          const shouldAutoTitle =
            c.title === "New Chat" && firstUser && firstUser.content.trim();
          return {
            ...c,
            title: shouldAutoTitle
              ? deriveConversationTitle(firstUser.content)
              : c.title,
            messages: nextMessages,
            provider: meta?.provider ?? c.provider,
            model: meta?.model ?? c.model,
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [],
  );

  return {
    hydrated,
    conversations,
    activeConversation,
    createNewChat,
    selectConversation,
    renameConversation,
    deleteConversation,
    setConversationMessages,
  };
}
