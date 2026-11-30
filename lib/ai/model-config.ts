import type { ModelOption, ProviderId } from "./types";

type ProviderConfigEntry = {
  id: ProviderId;
  name: string;
  envKey: string;
  modelEnvKey: string;
  defaultModel: string;
  models: ModelOption[];
};

export const PROVIDER_CONFIGS: Record<ProviderId, ProviderConfigEntry> = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    modelEnvKey: "GEMINI_MODEL",
    defaultModel: "gemini-3.6-flash",
    models: [
      {
        id: "gemini-3.6-flash",
        label: "Gemini 3.6 Flash",
        description: "Fast reasoning, coding, and multimodal intelligence",
      },
      {
        id: "gemini-3.5-flash-lite",
        label: "Gemini 3.5 Flash-Lite",
        description: "Ultra-fast, lightweight responses",
      },
      {
        id: "gemini-3.1-pro-preview",
        label: "Gemini 3.1 Pro",
        description: "Deep reasoning for complex tasks",
      },
    ],
  },
  groq: {
    id: "groq",
    name: "Groq",
    envKey: "GROQ_API_KEY",
    modelEnvKey: "GROQ_MODEL",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      {
        id: "llama-3.3-70b-versatile",
        label: "Llama 3.3 70B Versatile",
        description: "High-speed general reasoning on Groq LPU",
      },
      {
        id: "llama-3.1-8b-instant",
        label: "Llama 3.1 8B Instant",
        description: "Near-instant lightweight responses",
      },
    ],
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    envKey: "OPENAI_API_KEY",
    modelEnvKey: "OPENAI_MODEL",
    defaultModel: "gpt-4o-mini",
    models: [
      {
        id: "gpt-4o-mini",
        label: "GPT-4o mini",
        description: "Fast, capable everyday intelligence",
      },
      {
        id: "gpt-4o",
        label: "GPT-4o",
        description: "Flagship multimodal reasoning",
      },
      {
        id: "gpt-4.1-mini",
        label: "GPT-4.1 mini",
        description: "Balanced speed and coding accuracy",
      },
    ],
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    envKey: "MISTRAL_API_KEY",
    modelEnvKey: "MISTRAL_MODEL",
    defaultModel: "mistral-small-latest",
    models: [
      {
        id: "mistral-small-latest",
        label: "Mistral Small",
        description: "Efficient, low-latency Mistral model",
      },
      {
        id: "mistral-large-latest",
        label: "Mistral Large",
        description: "Top-tier reasoning and multilingual fluency",
      },
    ],
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic Claude",
    envKey: "ANTHROPIC_API_KEY",
    modelEnvKey: "ANTHROPIC_MODEL",
    defaultModel: "claude-sonnet-4-5",
    models: [
      {
        id: "claude-sonnet-4-5",
        label: "Claude Sonnet 4.5",
        description: "Nuanced writing, coding, and analysis",
      },
      {
        id: "claude-haiku-4-5",
        label: "Claude Haiku 4.5",
        description: "Fast, concise Claude responses",
      },
    ],
  },
};

export function getProviderDefaultModel(providerId: ProviderId): string {
  const cfg = PROVIDER_CONFIGS[providerId];
  const envOverride = process.env[cfg.modelEnvKey]?.trim();
  return envOverride || cfg.defaultModel;
}

export function getProviderModels(providerId: ProviderId): ModelOption[] {
  const cfg = PROVIDER_CONFIGS[providerId];
  const envOverride = process.env[cfg.modelEnvKey]?.trim();
  if (envOverride && !cfg.models.some((m) => m.id === envOverride)) {
    return [
      {
        id: envOverride,
        label: envOverride,
        description: "Configured via environment",
      },
      ...cfg.models,
    ];
  }
  return cfg.models;
}
