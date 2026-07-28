import { ArrowRight, ExternalLink } from "lucide-react";
import type { BotReply } from "@/lib/chat/schema";

// Renders the two action variants that are plain call-to-action buttons
// rather than richer cards (ProjectMiniCard/ContactMiniCard cover
// show_projects/show_contact; "none" renders nothing).
export function ActionButtons({
  action,
  takeMeThereLabel,
  onSectionLink,
}: {
  action: BotReply["action"];
  takeMeThereLabel: string;
  onSectionLink: (sectionId: string) => void;
}) {
  if (action.type === "scroll_to_section") {
    return (
      <button
        type="button"
        onClick={() => onSectionLink(action.sectionId)}
        className="inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        {takeMeThereLabel}
        <ArrowRight className="size-3.5" />
      </button>
    );
  }

  if (action.type === "open_link") {
    return (
      <a
        href={action.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        {action.label}
        <ExternalLink className="size-3.5" />
      </a>
    );
  }

  return null;
}
