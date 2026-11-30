import { getProviderDefaultModel, getProviderModels, PROVIDER_CONFIGS } from "../model-config";
import type { AIProviderAdapter, AIStreamParams } from "../types";
import { streamOpenAICompatible } from "./openai-compatible";

export const openaiProvider: AIProviderAdapter = {
  id: "openai",
  name: PROVIDER_CONFIGS.openai.name,

  isConfigured() {
    return Boolean(process.env.OPENAI_API_KEY?.trim());
  },

  getDefaultModel() {
    return getProviderDefaultModel("openai");
  },

  getModels() {
    return getProviderModels("openai");
  },

  streamChat(params: AIStreamParams) {
    return streamOpenAICompatible(
      {
        providerName: PROVIDER_CONFIGS.openai.name,
        endpoint: "https://api.openai.com/v1/chat/completions",
        apiKey: process.env.OPENAI_API_KEY,
      },
      params,
    );
  },
};
