"use client";

import dynamic from "next/dynamic";

// ssr:false can only be used from a Client Component (Next.js constraint,
// confirmed in node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md)
// — app/[locale]/layout.tsx stays a Server Component, so this thin loader
// is the client boundary that carries the ssr:false dynamic import.
const ChatWidget = dynamic(
  () => import("./chat-widget").then((mod) => mod.ChatWidget),
  { ssr: false }
);

export function ChatWidgetLoader() {
  return <ChatWidget />;
}
