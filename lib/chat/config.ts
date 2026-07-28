import { Type } from "@google/genai";
import { SECTION_IDS } from "@/lib/constants";
import { CHAT_INTENTS } from "./schema";

// Single place to bump the model — see spec 07 §5.1.
export const CHAT_MODEL = "gemini-2.5-flash";

// Flattened equivalent of botReplySchema's discriminated union — Gemini's
// structured-output schema doesn't support discriminated unions, so every
// action field is optional/nullable and the server re-validates the
// normalized result against botReplySchema before trusting it.
export const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    intent: { type: Type.STRING, enum: [...CHAT_INTENTS] },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      minItems: 2,
      maxItems: 3,
    },
    action: {
      type: Type.OBJECT,
      properties: {
        type: {
          type: Type.STRING,
          enum: [
            "none",
            "scroll_to_section",
            "open_link",
            "show_projects",
            "show_contact",
          ],
        },
        sectionId: { type: Type.STRING, enum: [...SECTION_IDS], nullable: true },
        url: { type: Type.STRING, nullable: true },
        label: { type: Type.STRING, nullable: true },
        projectIds: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          nullable: true,
        },
      },
      required: ["type"],
    },
  },
  required: ["reply", "intent", "suggestions", "action"],
  propertyOrdering: ["reply", "intent", "suggestions", "action"],
} as const;
