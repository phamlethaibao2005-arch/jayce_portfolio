"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function ChatInput({
  onSend,
  disabled,
  placeholder,
  countdownSec,
}: {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder: string;
  countdownSec?: number;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
  }

  return (
    <div className="flex items-end gap-2 border-t border-border p-3">
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={countdownSec ? `${placeholder} (${countdownSec}s)` : placeholder}
        disabled={disabled}
        rows={1}
        className="max-h-[120px] min-h-9 resize-none py-2"
      />
      <Button
        type="button"
        size="icon"
        disabled={disabled || value.trim().length === 0}
        onClick={submit}
        aria-label="Send"
      >
        <Send className="size-4" />
      </Button>
    </div>
  );
}
