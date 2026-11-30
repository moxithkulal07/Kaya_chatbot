import { getProviderDefaultModel, getProviderModels, PROVIDER_CONFIGS } from "../model-config";
import type { AIProviderAdapter, AIStreamParams } from "../types";
import { streamOpenAICompatible } from "./openai-compatible";

export const mistralProvider: AIProviderAdapter = {
  id: "mistral",
  name: PROVIDER_CONFIGS.mistral.name,

  isConfigured() {
    return Boolean(process.env.MISTRAL_API_KEY?.trim());
  },

  getDefaultModel() {
    return getProviderDefaultModel("mistral");
  },

  getModels() {
    return getProviderModels("mistral");
  },

  streamChat(params: AIStreamParams) {
    return streamOpenAICompatible(
      {
        providerName: PROVIDER_CONFIGS.mistral.name,
        endpoint: "https://api.mistral.ai/v1/chat/completions",
        apiKey: process.env.MISTRAL_API_KEY,
      },
      params,
    );
  },
};
