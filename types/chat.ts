import type { ProviderId } from "@/lib/ai/types";

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  provider?: ProviderId;
  model?: string;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  provider?: ProviderId;
  model?: string;
};

export type ChatErrorState = {
  message: string;
  failedProvider?: ProviderId;
  canRetry?: boolean;
};
