export const PROVIDER_IDS = [
  "gemini",
  "groq",
  "openai",
  "mistral",
  "anthropic",
] as const;

export type ProviderId = (typeof PROVIDER_IDS)[number];

export type ModelOption = {
  id: string;
  label: string;
  description?: string;
};

export type ProviderPublicInfo = {
  id: ProviderId;
  name: string;
  configured: boolean;
  defaultModel: string;
  models: ModelOption[];
  unavailableReason?: string;
};

export type AIMessageRole = "user" | "assistant";

export type AIMessage = {
  role: AIMessageRole;
  content: string;
};

export type AIStreamParams = {
  model: string;
  messages: AIMessage[];
  systemPrompt: string;
  signal?: AbortSignal;
};

export interface AIProviderAdapter {
  id: ProviderId;
  name: string;
  isConfigured(): boolean;
  getDefaultModel(): string;
  getModels(): ModelOption[];
  streamChat(params: AIStreamParams): AsyncGenerator<string, void, unknown>;
}
