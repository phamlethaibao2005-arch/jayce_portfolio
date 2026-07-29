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
        showCloseButton={false}
        // The base `data-[side=bottom]:*` classes (sheet.tsx) set inset-x-0/
        // bottom-0/h-auto with an attribute-selector, which has *higher* CSS
        // specificity than a plain `sm:` breakpoint class — without `!` the
        // sm+ overrides below silently lose and the panel anchors full-width
        // from the left instead of docking bottom-right. `overflow-hidden`
        // is required so the fixed-height panel clips instead of growing
        // past it when ChatMessages' content is tall (it scrolls internally
        // instead — see chat-messages.tsx's min-h-0 fix).
        // `svh` (not `vh`) matters here: this panel is `fixed`, bottom-anchored,
        // with a hard height. Plain `vh` on mobile is measured against the
        // *largest* viewport (browser chrome hidden), so with the address bar
        // visible the panel is taller than what's actually on screen — its
        // top (the header, with the clear/close buttons) gets pushed above
        // the visible area. Because the panel is fixed, not scrollable
        // content, there's no swipe gesture that reveals it. `svh` is the
        // smallest-viewport unit, matching hero-section.tsx's `min-h-[100svh]`
        // fix for the same class of mobile viewport bug.
        className="flex h-[92svh] flex-col gap-0 overflow-hidden p-0 sm:inset-auto! sm:left-auto! sm:bottom-24! sm:right-6! sm:h-140! sm:w-95 sm:rounded-2xl sm:border"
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
