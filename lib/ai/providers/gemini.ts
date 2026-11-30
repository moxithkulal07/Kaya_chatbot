import { GoogleGenAI } from "@google/genai";
import { getProviderDefaultModel, getProviderModels, PROVIDER_CONFIGS } from "../model-config";
import type { AIProviderAdapter, AIStreamParams } from "../types";

export class ProviderError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "ProviderError";
    this.status = status;
  }
}

export const geminiProvider: AIProviderAdapter = {
  id: "gemini",
  name: PROVIDER_CONFIGS.gemini.name,

  isConfigured() {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  },

  getDefaultModel() {
    return getProviderDefaultModel("gemini");
  },

  getModels() {
    return getProviderModels("gemini");
  },

  async *streamChat({ model, messages, systemPrompt, signal }: AIStreamParams) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new ProviderError("Google Gemini API key is not configured on the server.", 503);
    }

    const ai = new GoogleGenAI({ apiKey });

    const contents = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const responseStream = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        abortSignal: signal,
      },
    });

    for await (const chunk of responseStream) {
      if (signal?.aborted) break;
      const text = chunk.text;
      if (text) {
        yield text;
      }
    }
  },
};
