import { isValidProviderId, getProviderAdapter } from "@/lib/ai/registry";
import type { AIMessage, ProviderId } from "@/lib/ai/types";

const MAX_MESSAGES = 60;
const MAX_MESSAGE_LENGTH = 32_000;
const MAX_MODEL_LENGTH = 128;

export type ValidatedChatPayload = {
  provider: ProviderId;
  model: string;
  messages: AIMessage[];
  conversationId?: string;
};

export function validateChatRequest(
  body: unknown,
): { ok: true; data: ValidatedChatPayload } | { ok: false; status: number; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "Request body must be a JSON object." };
  }

  const record = body as Record<string, unknown>;

  if (!isValidProviderId(record.provider)) {
    return {
      ok: false,
      status: 400,
      error: "Unsupported or missing AI provider.",
    };
  }

  const provider = record.provider;
  const adapter = getProviderAdapter(provider);

  if (!adapter.isConfigured()) {
    return {
      ok: false,
      status: 503,
      error: `${adapter.name} is not configured on the server. Add its API key to .env.local or switch to another configured provider.`,
    };
  }

  const rawModel =
    typeof record.model === "string" ? record.model.trim() : adapter.getDefaultModel();
  if (!rawModel || rawModel.length > MAX_MODEL_LENGTH) {
    return { ok: false, status: 400, error: "Invalid model identifier." };
  }

  // Ensure model is in the allowlisted models for this provider
  const allowedModels = adapter.getModels().map((m) => m.id);
  const model = allowedModels.includes(rawModel) ? rawModel : "";
  if (!model) {
    return {
      ok: false,
      status: 400,
      error: `Model "${rawModel}" is not enabled for ${adapter.name}.`,
    };
  }

  if (!Array.isArray(record.messages) || record.messages.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "Messages array is required and cannot be empty.",
    };
  }

  if (record.messages.length > MAX_MESSAGES) {
    return {
      ok: false,
      status: 400,
      error: `Conversation exceeds the ${MAX_MESSAGES}-message request limit.`,
    };
  }

  const sanitizedMessages: AIMessage[] = [];
  for (const item of record.messages) {
    if (!item || typeof item !== "object") {
      return { ok: false, status: 400, error: "Malformed message entry." };
    }
    const m = item as Record<string, unknown>;
    if (m.role !== "user" && m.role !== "assistant") {
      return { ok: false, status: 400, error: "Invalid message role." };
    }
    if (typeof m.content !== "string") {
      return { ok: false, status: 400, error: "Message content must be a string." };
    }
    const content = m.content.trim();
    if (!content) {
      return { ok: false, status: 400, error: "Message content cannot be empty." };
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        status: 413,
        error: `A single message exceeds the ${MAX_MESSAGE_LENGTH.toLocaleString()} character limit.`,
      };
    }
    sanitizedMessages.push({ role: m.role, content });
  }

  const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
  if (lastMessage.role !== "user") {
    return {
      ok: false,
      status: 400,
      error: "The latest message in the conversation must be from the user.",
    };
  }

  const conversationId =
    typeof record.conversationId === "string"
      ? record.conversationId.slice(0, 128)
      : undefined;

  return {
    ok: true,
    data: {
      provider,
      model,
      messages: sanitizedMessages,
      conversationId,
    },
  };
}
