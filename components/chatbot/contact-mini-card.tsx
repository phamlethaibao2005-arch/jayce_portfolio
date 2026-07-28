"use client";

import { Mail, Phone, Copy } from "lucide-react";
import { toast } from "sonner";
import { profile } from "@/data/profile";

export function ContactMiniCard() {
  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success(value);
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3 text-sm">
      <button
        type="button"
        onClick={() => copy(profile.email)}
        className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-muted"
      >
        <span className="flex items-center gap-2 text-foreground">
          <Mail className="size-4 text-primary" />
          {profile.email}
        </span>
        <Copy className="size-3.5 text-muted-foreground" />
      </button>
      <button
        type="button"
        onClick={() => copy(profile.phone)}
        className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-muted"
      >
        <span className="flex items-center gap-2 text-foreground">
          <Phone className="size-4 text-primary" />
          {profile.phone}
        </span>
        <Copy className="size-3.5 text-muted-foreground" />
      </button>
    </div>
  );
}
