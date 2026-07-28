"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble, type ChatMessage } from "./message-bubble";
import { TypingIndicator } from "./typing-indicator";
import { SuggestionChips } from "./suggestion-chips";
import { ProjectMiniCard } from "./project-mini-card";
import { ContactMiniCard } from "./contact-mini-card";
import { ActionButtons } from "./action-buttons";
import type { BotReply } from "@/lib/chat/schema";
import type { Locale } from "@/data/types";

export type DisplayMessage = ChatMessage & {
  action?: BotReply["action"];
  suggestions?: string[];
};

export function ChatMessages({
  messages,
  locale,
  isWaiting,
  onSectionLink,
  onSuggestionPick,
  onRetry,
  retryLabel,
  takeMeThereLabel,
}: {
  messages: DisplayMessage[];
  locale: Locale;
  isWaiting: boolean;
  onSectionLink: (sectionId: string) => void;
  onSuggestionPick: (text: string) => void;
  onRetry: () => void;
  retryLabel: string;
  takeMeThereLabel: string;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isWaiting]);

  const lastMessage = messages.at(-1);

  return (
    // min-h-0 is required: a flex child's default min-height is `auto`
    // (its content size), so without this the ScrollArea grows to fit all
    // messages instead of scrolling internally — pushing the input off the
    // bottom and spilling the whole panel past its fixed height.
    <ScrollArea className="min-h-0 flex-1 px-3">
      <div
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        className="flex flex-col gap-3 py-3"
      >
        {messages.map((message) => (
          <div key={message.id} className="flex flex-col gap-2">
            <MessageBubble message={message} onSectionLink={onSectionLink} />
            {message.action?.type === "show_projects" && (
              <ProjectMiniCard projectIds={message.action.projectIds} locale={locale} />
            )}
            {message.action?.type === "show_contact" && <ContactMiniCard />}
            {message.action &&
              (message.action.type === "scroll_to_section" ||
                message.action.type === "open_link") && (
                <ActionButtons
                  action={message.action}
                  takeMeThereLabel={takeMeThereLabel}
                  onSectionLink={onSectionLink}
                />
              )}
            {message.isError && message === lastMessage && (
              <button
                type="button"
                onClick={onRetry}
                className="self-start rounded-full border border-border px-3 py-1 text-xs text-foreground hover:border-primary/50"
              >
                {retryLabel}
              </button>
            )}
          </div>
        ))}
        {isWaiting && <TypingIndicator />}
        {!isWaiting && lastMessage?.role === "model" && lastMessage.suggestions && (
          <SuggestionChips suggestions={lastMessage.suggestions} onPick={onSuggestionPick} />
        )}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
