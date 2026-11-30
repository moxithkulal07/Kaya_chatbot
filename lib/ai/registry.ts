import { anthropicProvider } from "./providers/anthropic";
import { geminiProvider } from "./providers/gemini";
import { groqProvider } from "./providers/groq";
import { mistralProvider } from "./providers/mistral";
import { openaiProvider } from "./providers/openai";
import {
  PROVIDER_IDS,
  type AIProviderAdapter,
  type ProviderId,
  type ProviderPublicInfo,
} from "./types";

const REGISTRY: Record<ProviderId, AIProviderAdapter> = {
  gemini: geminiProvider,
  groq: groqProvider,
  openai: openaiProvider,
  mistral: mistralProvider,
  anthropic: anthropicProvider,
};

export function isValidProviderId(value: unknown): value is ProviderId {
  return (
    typeof value === "string" &&
    (PROVIDER_IDS as readonly string[]).includes(value)
  );
}

export function getProviderAdapter(providerId: ProviderId): AIProviderAdapter {
  return REGISTRY[providerId];
}

export function getProvidersPublicInfo(): ProviderPublicInfo[] {
  return PROVIDER_IDS.map((id) => {
    const adapter = REGISTRY[id];
    const configured = adapter.isConfigured();
    return {
      id: adapter.id,
      name: adapter.name,
      configured,
      defaultModel: adapter.getDefaultModel(),
      models: adapter.getModels(),
      unavailableReason: configured
        ? undefined
        : `Add ${id.toUpperCase()}_API_KEY to .env.local on the server to enable ${adapter.name}.`,
    };
  });
}
