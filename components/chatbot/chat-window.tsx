import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ChatHeader } from "./chat-header";
import { ChatMessages, type DisplayMessage } from "./chat-messages";
import { ChatInput } from "./chat-input";
import type { Locale } from "@/data/types";

export function ChatWindow({
  open,
  onOpenChange,
  title,
  messages,
  locale,
  isWaiting,
  onSectionLink,
  onSuggestionPick,
  onRetry,
  onClear,
  clearLabel,
  retryLabel,
  takeMeThereLabel,
  onSend,
  inputPlaceholder,
  countdownSec,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  messages: DisplayMessage[];
  locale: Locale;
  isWaiting: boolean;
  onSectionLink: (sectionId: string) => void;
  onSuggestionPick: (text: string) => void;
  onRetry: () => void;
  onClear: () => void;
  clearLabel: string;
  retryLabel: string;
  takeMeThereLabel: string;
  onSend: (text: string) => void;
  inputPlaceholder: string;
  countdownSec?: number;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="flex h-[92vh] flex-col gap-0 p-0 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:w-[380px] sm:rounded-2xl sm:border"
      >
        <ChatHeader title={title} onClear={onClear} clearLabel={clearLabel} />
        <ChatMessages
          messages={messages}
          locale={locale}
          isWaiting={isWaiting}
          onSectionLink={onSectionLink}
          onSuggestionPick={onSuggestionPick}
          onRetry={onRetry}
          retryLabel={retryLabel}
          takeMeThereLabel={takeMeThereLabel}
        />
        <ChatInput
          onSend={onSend}
          disabled={isWaiting || Boolean(countdownSec)}
          placeholder={inputPlaceholder}
          countdownSec={countdownSec}
        />
      </SheetContent>
    </Sheet>
  );
}
