"use client";

import { useState } from "react";
import { KeyRound, X } from "lucide-react";
import type { ProviderId } from "@/lib/ai/types";
import { useChat } from "@/hooks/useChat";
import { useConversations } from "@/hooks/useConversations";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { ChatSidebar } from "./ChatSidebar";
import { MessageComposer } from "./MessageComposer";

export function ChatLayout() {
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const {
    conversations,
    activeConversation,
    hydrated,
    createNewChat,
    selectConversation,
    renameConversation,
    deleteConversation,
    setConversationMessages,
  } = useConversations();

  const {
    providers,
    providersLoading,
    selectedProvider,
    selectedModel,
    selectProviderAndModel,
    isStreaming,
    error,
    clearError,
    sendMessage,
    stopGeneration,
    regenerateLastResponse,
  } = useChat({
    activeConversation,
    setConversationMessages,
  });

  const handleRetryWithProvider = (provider: ProviderId, model: string) => {
    selectProviderAndModel(provider, model);
    void regenerateLastResponse(provider, model);
  };

  // After providers are loaded, check if any are configured
  const noProvidersConfigured =
    !providersLoading &&
    providers.length > 0 &&
    providers.every((p) => !p.configured);

  // Composer is disabled only during streaming or before conversation is hydrated
  const composerDisabled = isStreaming || (hydrated === false && !activeConversation);

  return (
    <div className="relative z-10 flex h-dvh w-full overflow-hidden">
      <ChatSidebar
        conversations={conversations}
        activeId={activeConversation?.id ?? null}
        desktopCollapsed={desktopCollapsed}
        mobileOpen={mobileOpen}
        disabled={isStreaming}
        onToggleDesktop={() => setDesktopCollapsed(true)}
        onCloseMobile={() => setMobileOpen(false)}
        onNewChat={() => {
          clearError();
          createNewChat(selectedProvider, selectedModel);
        }}
        onSelectConversation={(id) => {
          clearError();
          selectConversation(id);
        }}
        onRenameConversation={renameConversation}
        onDeleteConversation={deleteConversation}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          desktopCollapsed={desktopCollapsed}
          onExpandDesktop={() => setDesktopCollapsed(false)}
          onOpenMobile={() => setMobileOpen(true)}
          providers={providers}
          providersLoading={providersLoading}
          selectedProvider={selectedProvider}
          selectedModel={selectedModel}
          isStreaming={isStreaming}
          onSelectModel={selectProviderAndModel}
        />

        {/* No-API-key banner */}
        {noProvidersConfigured && !bannerDismissed && (
          <div
            role="alert"
            className="flex items-start gap-3 border-b border-amber-400/25 bg-amber-950/40 px-4 py-3 text-sm text-amber-100 backdrop-blur-sm"
          >
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <p className="flex-1 leading-relaxed">
              <strong className="font-semibold">No API key found.</strong> Create a{" "}
              <code className="rounded bg-amber-900/60 px-1 py-0.5 text-amber-200">
                .env.local
              </code>{" "}
              file in the project root with at least one key, e.g.{" "}
              <code className="rounded bg-amber-900/60 px-1 py-0.5 text-amber-200">
                GEMINI_API_KEY=your_key
              </code>
              , then restart the dev server.
            </p>
            <button
              type="button"
              aria-label="Dismiss banner"
              onClick={() => setBannerDismissed(true)}
              className="shrink-0 rounded p-0.5 text-amber-300 hover:text-amber-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <main className="flex min-h-0 flex-1 flex-col">
          <ChatMessages
            messages={activeConversation?.messages ?? []}
            isStreaming={isStreaming}
            error={error}
            providers={providers}
            selectedProvider={selectedProvider}
            onSelectPrompt={(prompt) => void sendMessage(prompt)}
            onRegenerate={() => void regenerateLastResponse()}
            onRetryWithProvider={handleRetryWithProvider}
            onDismissError={clearError}
          />

          <MessageComposer
            isStreaming={isStreaming}
            disabled={composerDisabled}
            onSend={(text) => void sendMessage(text)}
            onStop={stopGeneration}
          />
        </main>
      </div>
    </div>
  );
}
