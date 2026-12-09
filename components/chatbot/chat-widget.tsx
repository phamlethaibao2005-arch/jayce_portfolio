"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChatToggler } from "./chat-toggler";
import { ChatWindow } from "./chat-window";
import type { DisplayMessage } from "./chat-messages";
import type { Locale } from "@/data/types";

const STORAGE_KEY = "jayce-chat-v1";
const MAX_HISTORY_SENT = 12;

function makeId() {
  return Math.random().toString(36).slice(2);
}

function readStoredMessages(): DisplayMessage[] {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function ChatWidget() {
  const locale = useLocale() as Locale;
  const t = useTranslations("chat");

  const [togglerVisible, setTogglerVisible] = useState(false);
  const [open, setOpen] = useState(false);
  // Lazy-initialized from sessionStorage — safe because this component is
  // only ever rendered client-side (dynamic import with ssr:false via
  // chat-widget-loader.tsx), so there's no SSR/client markup mismatch risk.
  const [messages, setMessages] = useState<DisplayMessage[]>(readStoredMessages);
  // Mirrors `messages` for handleSend/handleRetry below. React (Strict Mode
  // especially) may invoke a setState updater function more than once per
  // call to check it's pure, so the network request itself must never live
  // inside an updater — it has to run exactly once, after the updater has
  // computed the next array via this ref.
  const messagesRef = useRef(messages);
  const [isWaiting, setIsWaiting] = useState(false);
  const [rateLimitedUntil, setRateLimitedUntil] = useState<number | null>(null);
  const [countdownSec, setCountdownSec] = useState<number>();

  // Toggler slides up 2s after load (spec 06 §6.4).
  useEffect(() => {
    const timeout = setTimeout(() => setTogglerVisible(true), 2000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (!rateLimitedUntil) return;
    const interval = setInterval(() => {
      const remaining = Math.ceil((rateLimitedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setRateLimitedUntil(null);
        setCountdownSec(undefined);
      } else {
        setCountdownSec(remaining);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitedUntil]);

  const sendToApi = useCallback(
    async (history: DisplayMessage[]) => {
      setIsWaiting(true);
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            messages: history.slice(-MAX_HISTORY_SENT).map((m) => ({
              role: m.role,
              text: m.text,
            })),
          }),
        });

        if (response.status === 429) {
          const data = (await response.json()) as { retryAfterSec?: number };
          setRateLimitedUntil(Date.now() + (data.retryAfterSec ?? 30) * 1000);
          setMessages((prev) => [
            ...prev,
            {
              id: makeId(),
              role: "model",
              text: t("errors.rateLimited", { seconds: data.retryAfterSec ?? 30 }),
              isError: true,
            },
          ]);
          return;
        }

        if (!response.ok) {
          setMessages((prev) => [
            ...prev,
            { id: makeId(), role: "model", text: t("errors.upstream"), isError: true },
          ]);
          return;
        }

        const reply = (await response.json()) as {
          reply: string;
          suggestions: string[];
          action: DisplayMessage["action"];
        };
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "model",
            text: reply.reply,
            suggestions: reply.suggestions,
            action: reply.action,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { id: makeId(), role: "model", text: t("errors.network"), isError: true },
        ]);
      } finally {
        setIsWaiting(false);
      }
    },
    [locale, t]
  );

  const handleSend = useCallback(
    (text: string) => {
      setMessages((prev) => {
        const next: DisplayMessage[] = [...prev, { id: makeId(), role: "user", text }];
        messagesRef.current = next;
        return next;
      });
      void sendToApi(messagesRef.current);
    },
    [sendToApi]
  );

  const handleRetry = useCallback(() => {
    setMessages((prev) => {
      const withoutError = prev.filter((m) => !m.isError);
      messagesRef.current = withoutError;
      return withoutError;
    });
    void sendToApi(messagesRef.current);
  }, [sendToApi]);

  function handleClear() {
    setMessages([]);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  function handleSectionLink(sectionId: string) {
    const target = document.getElementById(sectionId);
    if (!target) {
      // Not on the home page (e.g. a project page): go back to it.
      window.location.assign(`/${locale}#${sectionId}`);
      return;
    }
    target.scrollIntoView({ behavior: "smooth" });
    if (window.innerWidth < 640) setOpen(false);
  }

  const displayMessages: DisplayMessage[] =
    messages.length > 0
      ? messages
      : [
          {
            id: "greeting",
            role: "model",
            text: t("greeting"),
            suggestions: t.raw("defaultSuggestions") as string[],
          },
        ];

  return (
    <>
      <ChatToggler open={open} visible={togglerVisible} onClick={() => setOpen((v) => !v)} />
      <ChatWindow
        open={open}
        onOpenChange={setOpen}
        title={t("title")}
        messages={displayMessages}
        locale={locale}
        isWaiting={isWaiting}
        onSectionLink={handleSectionLink}
        onSuggestionPick={handleSend}
        onRetry={handleRetry}
        onClear={handleClear}
        clearLabel={t("clear")}
        retryLabel={t("retry")}
        takeMeThereLabel={t("actions.takeMeThere")}
        onSend={handleSend}
        inputPlaceholder={t("inputPlaceholder")}
        countdownSec={countdownSec}
      />
    </>
  );
}
