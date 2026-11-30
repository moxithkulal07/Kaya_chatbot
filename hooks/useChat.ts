"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProviderId, ProviderPublicInfo } from "@/lib/ai/types";
import { generateId } from "@/lib/chat/storage";
import type { ChatErrorState, ChatMessage, Conversation } from "@/types/chat";

type UseChatParams = {
  activeConversation: Conversation | null;
  setConversationMessages: (
    id: string,
    updater: (prev: ChatMessage[]) => ChatMessage[],
    meta?: { provider?: ProviderId; model?: string },
  ) => void;
};

export function useChat({
  activeConversation,
  setConversationMessages,
}: UseChatParams) {
  const [providers, setProviders] = useState<ProviderPublicInfo[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<ProviderId>("gemini");
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3.6-flash");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<ChatErrorState | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  // Fetch configured providers from server (never exposes secrets)
  useEffect(() => {
    let cancelled = false;
    async function loadProviders() {
      try {
        const res = await fetch("/api/providers", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load AI providers.");
        const data = (await res.json()) as { providers?: ProviderPublicInfo[] };
        if (cancelled || !Array.isArray(data.providers)) return;

        setProviders(data.providers);

        // Pick the first configured provider by default if current isn't configured
        const configured = data.providers.filter((p) => p.configured);
        if (configured.length > 0) {
          const preferred =
            configured.find((p) => p.id === "gemini") ?? configured[0];
          setSelectedProvider(preferred.id);
          setSelectedModel(preferred.defaultModel);
        } else if (data.providers.length > 0) {
          setSelectedProvider(data.providers[0].id);
          setSelectedModel(data.providers[0].defaultModel);
        }
      } catch {
        // Keep safe defaults; UI will show provider status
      } finally {
        if (!cancelled) setProvidersLoading(false);
      }
    }
    loadProviders();
    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup active stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const selectProviderAndModel = useCallback(
    (providerId: ProviderId, modelId?: string) => {
      const info = providers.find((p) => p.id === providerId);
      setSelectedProvider(providerId);
      setSelectedModel(modelId || info?.defaultModel || "");
      setError(null);
    },
    [providers],
  );

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setIsStreaming(false);
  }, []);

  const streamReply = useCallback(
    async (
      conversationId: string,
      historyForApi: Array<{ role: "user" | "assistant"; content: string }>,
      providerId: ProviderId,
      modelId: string,
    ) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setIsStreaming(true);
      setError(null);

      const assistantMsgId = generateId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        provider: providerId,
        model: modelId,
      };

      setConversationMessages(
        conversationId,
        (prev) => [...prev, assistantPlaceholder],
        { provider: providerId, model: modelId },
      );

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: providerId,
            model: modelId,
            messages: historyForApi,
            conversationId,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errMessage = `Request failed (${res.status}).`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errMessage = errJson.error;
          } catch {
            // ignore
          }
          throw new Error(errMessage);
        }

        if (!res.body) {
          throw new Error("Server returned an empty stream.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const event = JSON.parse(trimmed) as {
                type: "delta" | "done" | "error";
                text?: string;
                message?: string;
                empty?: boolean;
              };
              if (event.type === "delta" && event.text) {
                accumulated += event.text;
                const snapshot = accumulated;
                setConversationMessages(conversationId, (prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: snapshot } : m,
                  ),
                );
              } else if (event.type === "error") {
                throw new Error(event.message || "Provider streaming failed.");
              } else if (event.type === "done" && event.empty && !accumulated) {
                throw new Error("The model returned an empty response.");
              }
            } catch (parseOrStreamErr) {
              if (
                parseOrStreamErr instanceof Error &&
                !(parseOrStreamErr instanceof SyntaxError)
              ) {
                throw parseOrStreamErr;
              }
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          // User stopped generation; remove empty placeholder if nothing arrived
          setConversationMessages(conversationId, (prev) =>
            prev.filter((m) => !(m.id === assistantMsgId && !m.content.trim())),
          );
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while contacting the AI provider.";

        // Remove empty placeholder so the UI stays clean
        setConversationMessages(conversationId, (prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && !m.content.trim())),
        );

        setError({
          message,
          failedProvider: providerId,
          canRetry: true,
        });
      } finally {
        abortRef.current = null;
        inFlightRef.current = false;
        setIsStreaming(false);
      }
    },
    [setConversationMessages],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      if (!activeConversation || inFlightRef.current) return;
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };

      const nextHistory = [...activeConversation.messages, userMessage];
      setConversationMessages(activeConversation.id, () => nextHistory, {
        provider: selectedProvider,
        model: selectedModel,
      });

      const apiMessages = nextHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      await streamReply(
        activeConversation.id,
        apiMessages,
        selectedProvider,
        selectedModel,
      );
    },
    [
      activeConversation,
      selectedModel,
      selectedProvider,
      setConversationMessages,
      streamReply,
    ],
  );

  const regenerateLastResponse = useCallback(
    async (overrideProvider?: ProviderId, overrideModel?: string) => {
      if (!activeConversation || inFlightRef.current) return;
      const messages = activeConversation.messages;
      if (messages.length === 0) return;

      // Trim trailing assistant messages so we regenerate from the last user prompt
      let lastUserIndex = -1;
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].role === "user") {
          lastUserIndex = i;
          break;
        }
      }
      if (lastUserIndex === -1) return;

      const trimmedHistory = messages.slice(0, lastUserIndex + 1);
      setConversationMessages(activeConversation.id, () => trimmedHistory);

      const targetProvider = overrideProvider ?? selectedProvider;
      const targetModel = overrideModel ?? selectedModel;

      await streamReply(
        activeConversation.id,
        trimmedHistory.map((m) => ({ role: m.role, content: m.content })),
        targetProvider,
        targetModel,
      );
    },
    [
      activeConversation,
      selectedModel,
      selectedProvider,
      setConversationMessages,
      streamReply,
    ],
  );

  return {
    providers,
    providersLoading,
    selectedProvider,
    selectedModel,
    selectProviderAndModel,
    isStreaming,
    error,
    clearError: () => setError(null),
    sendMessage,
    stopGeneration,
    regenerateLastResponse,
  };
}
