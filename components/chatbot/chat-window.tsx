"use client";

import { useLayoutEffect, useRef } from "react";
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
  const panelRef = useRef<HTMLDivElement>(null);

  // `svh` alone doesn't cut it: in-app browsers (e.g. Facebook's) run their
  // own WebView with top/bottom chrome bars that aren't always reflected
  // correctly in `svh`/`dvh` — the panel's CSS height ends up taller than
  // what's actually on screen, so its top (the header, with the clear/close
  // buttons) renders above the visible area. Since the panel is `fixed`,
  // not scrollable content, no swipe gesture can reach it. Measuring the
  // real visible height via `visualViewport` and writing it as a CSS var
  // sidesteps whatever that WebView's viewport units get wrong — `92svh`
  // (see className below) is only the pre-JS fallback for first paint.
  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    function syncHeight() {
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      panel!.style.setProperty("--chat-panel-h", `${viewportHeight * 0.92}px`);
    }

    syncHeight();
    window.visualViewport?.addEventListener("resize", syncHeight);
    window.addEventListener("resize", syncHeight);
    window.addEventListener("orientationchange", syncHeight);
    return () => {
      window.visualViewport?.removeEventListener("resize", syncHeight);
      window.removeEventListener("resize", syncHeight);
      window.removeEventListener("orientationchange", syncHeight);
    };
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        ref={panelRef}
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
        // Verified via the built CSS: `data-[side=bottom]:h-auto` (sheet.tsx)
        // and our own height utility carry equal specificity, and without
        // `!` the *later* one in the generated stylesheet wins the tie —
        // which was `h-auto`, silently discarding our height and letting the
        // panel grow/shrink to fit its content instead of staying fixed.
        // `max-sm:` scopes it below the `sm:` breakpoint so it never fights
        // the `sm:h-140!` desktop override for the same tie-break reason.
        className="flex max-sm:h-(--chat-panel-h,92svh)! flex-col gap-0 overflow-hidden p-0 sm:inset-auto! sm:left-auto! sm:bottom-24! sm:right-6! sm:h-140! sm:w-95 sm:rounded-2xl sm:border"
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
