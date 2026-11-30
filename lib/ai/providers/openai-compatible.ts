import type { AIStreamParams } from "../types";
import { ProviderError } from "./gemini";

export type OpenAICompatibleConfig = {
  providerName: string;
  endpoint: string;
  apiKey: string | undefined;
};

/**
 * Shared SSE streaming helper for OpenAI-compatible Chat Completions APIs
 * (OpenAI, Groq, Mistral).
 */
export async function* streamOpenAICompatible(
  cfg: OpenAICompatibleConfig,
  { model, messages, systemPrompt, signal }: AIStreamParams,
): AsyncGenerator<string, void, unknown> {
  const apiKey = cfg.apiKey?.trim();
  if (!apiKey) {
    throw new ProviderError(
      `${cfg.providerName} API key is not configured on the server.`,
      503,
    );
  }

  const response = await fetch(cfg.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
    signal,
  });

  if (!response.ok) {
    throw await buildSafeHttpError(cfg.providerName, response);
  }

  if (!response.body) {
    throw new ProviderError(
      `${cfg.providerName} returned an empty response stream.`,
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
        if (!line || !line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;

        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            yield delta;
          }
        } catch {
          // Ignore malformed keepalive or partial SSE lines
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function buildSafeHttpError(
  providerName: string,
  response: Response,
): Promise<ProviderError> {
  const status = response.status;
  let safeDetail = "";

  try {
    const data = (await response.json()) as {
      error?: { message?: string } | string;
      message?: string;
    };
    const rawMsg =
      typeof data.error === "string"
        ? data.error
        : data.error?.message || data.message || "";
    // Strip any accidental key-like tokens
    safeDetail = rawMsg.replace(/(sk-|gsk_|AIza)[A-Za-z0-9_-]{8,}/g, "[REDACTED]");
  } catch {
    // Ignore non-JSON error bodies
  }

  if (status === 401 || status === 403) {
    return new ProviderError(
      `${providerName} authentication failed. Please check the configured API key on the server.`,
      401,
    );
  }
  if (status === 429) {
    return new ProviderError(
      `${providerName} rate limit reached. Please wait a moment or switch to another provider.`,
      429,
    );
  }
  if (status === 404 || status === 400) {
    return new ProviderError(
      `${providerName} rejected the request${safeDetail ? `: ${safeDetail.slice(0, 180)}` : "."}`,
      400,
    );
  }
  return new ProviderError(
    `${providerName} is temporarily unavailable (HTTP ${status}).`,
    502,
  );
}
