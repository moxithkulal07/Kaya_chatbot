import type { Metadata } from "next";
import { ChatLayout } from "@/components/chat/ChatLayout";

export const metadata: Metadata = {
  title: "Chat with KAYA — KAYA AI",
  description:
    "Chat with KAYA, your witty, multi-provider AI companion.",
};

export default function ChatPage() {
  return <ChatLayout />;
}
