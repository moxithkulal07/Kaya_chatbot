import { getProviderDefaultModel, getProviderModels, PROVIDER_CONFIGS } from "../model-config";
import type { AIProviderAdapter, AIStreamParams } from "../types";
import { ProviderError } from "./gemini";
import { buildSafeHttpError } from "./openai-compatible";

export const anthropicProvider: AIProviderAdapter = {
  id: "anthropic",
  name: PROVIDER_CONFIGS.anthropic.name,

  isConfigured() {
    return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  },

  getDefaultModel() {
    return getProviderDefaultModel("anthropic");
  },

  getModels() {
    return getProviderModels("anthropic");
  },

  async *streamChat({ model, messages, systemPrompt, signal }: AIStreamParams) {
    const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
    if (!apiKey) {
      throw new ProviderError(
        "Anthropic Claude API key is not configured on the server.",
        503,
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        stream: true,
        system: systemPrompt,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
      signal,
    });

    if (!response.ok) {
      throw await buildSafeHttpError(PROVIDER_CONFIGS.anthropic.name, response);
    }

    if (!response.body) {
      throw new ProviderError(
        "Anthropic Claude returned an empty response stream.",
        502,
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        if (signal?.aborted) break;
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          try {
            const event = JSON.parse(payload) as {
              type?: string;
              delta?: { type?: string; text?: string };
            };
            if (
              event.type === "content_block_delta" &&
              event.delta?.type === "text_delta" &&
              event.delta.text
            ) {
              yield event.delta.text;
            }
          } catch {
            // Ignore partial or non-JSON SSE events
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};
