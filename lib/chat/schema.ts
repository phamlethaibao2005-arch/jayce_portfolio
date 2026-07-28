import { z } from "zod";
import { SECTION_IDS } from "@/lib/constants";

export const chatRequestSchema = z.object({
  locale: z.enum(["en", "vi"]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(12),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const CHAT_INTENTS = [
  "greeting",
  "about_profile",
  "projects",
  "services_hire",
  "contact",
  "fun",
  "off_topic",
] as const;

export const botReplySchema = z.object({
  // Markdown limited to bold/italic/bullet-list/link — no heading/code/image.
  reply: z.string().min(1).max(1600),
  intent: z.enum(CHAT_INTENTS),
  // Quick replies, phrased in the user's voice, same language as `reply`.
  suggestions: z.array(z.string().max(60)).min(2).max(3),
  action: z.discriminatedUnion("type", [
    z.object({ type: z.literal("none") }),
    z.object({
      type: z.literal("scroll_to_section"),
      sectionId: z.enum(SECTION_IDS),
    }),
    z.object({
      type: z.literal("open_link"),
      url: z.url(),
      label: z.string().max(40),
    }),
    z.object({
      type: z.literal("show_projects"),
      projectIds: z.array(z.string()).min(1).max(3),
    }),
    z.object({ type: z.literal("show_contact") }),
  ]),
});
export type BotReply = z.infer<typeof botReplySchema>;
