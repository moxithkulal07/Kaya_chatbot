import { getProviderDefaultModel, getProviderModels, PROVIDER_CONFIGS } from "../model-config";
import type { AIProviderAdapter, AIStreamParams } from "../types";
import { streamOpenAICompatible } from "./openai-compatible";

export const groqProvider: AIProviderAdapter = {
  id: "groq",
  name: PROVIDER_CONFIGS.groq.name,

  isConfigured() {
    return Boolean(process.env.GROQ_API_KEY?.trim());
  },

  getDefaultModel() {
    return getProviderDefaultModel("groq");
  },

  getModels() {
    return getProviderModels("groq");
  },

  streamChat(params: AIStreamParams) {
    return streamOpenAICompatible(
      {
        providerName: PROVIDER_CONFIGS.groq.name,
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: process.env.GROQ_API_KEY,
      },
      params,
    );
  },
};
