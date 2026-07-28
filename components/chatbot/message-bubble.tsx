"use client";

import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

export type ChatMessage = {
  id: string;
  role: "user" | "model";
  text: string;
  isError?: boolean;
};

export function MessageBubble({
  message,
  onSectionLink,
}: {
  message: ChatMessage;
  onSectionLink: (sectionId: string) => void;
}) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn("flex", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
          isUser
            ? "bg-primary text-primary-foreground"
            : message.isError
              ? "border border-destructive/30 bg-destructive/10 text-destructive"
              : "bg-muted text-foreground"
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.text}</p>
        ) : (
          <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1">
            <ReactMarkdown
              allowedElements={["p", "strong", "em", "ul", "ol", "li", "a"]}
              components={{
                a: ({ href, children }) => {
                  if (href?.startsWith("#")) {
                    return (
                      <button
                        type="button"
                        className="text-primary underline underline-offset-2"
                        onClick={() => onSectionLink(href.slice(1))}
                      >
                        {children}
                      </button>
                    );
                  }
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-2"
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
}
