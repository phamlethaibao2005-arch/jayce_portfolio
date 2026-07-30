"use client";

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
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
  const lastMessage = messages.at(-1);

  return (
    // `autoScroll` only jumps to the newest message when the user is already
    // pinned to the bottom — unlike the old manual `scrollIntoView` on every
    // message, it won't yank someone back down while they've swiped up to
    // reread history. The viewport below is a plain native `overflow-y-auto`
    // (no JS-driven scroll/thumb math on every scroll event like the old
    // base-ui ScrollArea), and `contain-content` + per-item `content-visibility`
    // keep scroll-triggered layout/paint work cheap — that combination is
    // what was making swipe scrolling feel stiff on both mobile and desktop.
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller className="min-h-0 flex-1">
        <MessageScrollerViewport className="px-3">
          <MessageScrollerContent
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="gap-3 py-3"
          >
            {messages.map((message) => (
              <MessageScrollerItem
                key={message.id}
                messageId={message.id}
                className="flex flex-col gap-2"
              >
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
              </MessageScrollerItem>
            ))}
            {isWaiting && (
              <MessageScrollerItem className="flex flex-col gap-2">
                <TypingIndicator />
              </MessageScrollerItem>
            )}
            {!isWaiting && lastMessage?.role === "model" && lastMessage.suggestions && (
              <MessageScrollerItem className="flex flex-col gap-2">
                <SuggestionChips suggestions={lastMessage.suggestions} onPick={onSuggestionPick} />
              </MessageScrollerItem>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end" />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
