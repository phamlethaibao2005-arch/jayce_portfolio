import { Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { profile } from "@/data/profile";
import { SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function ChatHeader({
  title,
  onClear,
  clearLabel,
}: {
  title: string;
  onClear: () => void;
  clearLabel: string;
}) {
  return (
    <SheetHeader className="flex-row items-center gap-3 border-b border-border p-3">
      <Avatar className="size-8">
        <AvatarFallback>{profile.alias.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <SheetTitle>{title}</SheetTitle>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <span aria-hidden className="size-1.5 rounded-full bg-emerald-500" />
          AI Assistant
        </p>
      </div>
      <button
        type="button"
        onClick={onClear}
        aria-label={clearLabel}
        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Trash2 className="size-4" />
      </button>
    </SheetHeader>
  );
}
