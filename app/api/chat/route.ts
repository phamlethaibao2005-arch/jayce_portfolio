import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { chatRequestSchema, botReplySchema, type BotReply } from "@/lib/chat/schema";
import { CHAT_MODEL, GEMINI_RESPONSE_SCHEMA } from "@/lib/chat/config";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";
import { checkRateLimit } from "@/lib/chat/rate-limit";
import { VALID_PROJECT_IDS } from "@/lib/chat/knowledge";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const TIMEOUT_MS = 15_000;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Gemini's flattened action shape (config.ts) → botReplySchema's
// discriminated union. Anything that doesn't match a known `type` falls
// back to "none" so a single malformed field can't invalidate the reply.
function normalizeAction(action: unknown): BotReply["action"] {
  if (typeof action !== "object" || action === null) return { type: "none" };
  const a = action as Record<string, unknown>;
  switch (a.type) {
    case "scroll_to_section":
      return typeof a.sectionId === "string"
        ? { type: "scroll_to_section", sectionId: a.sectionId as BotReply["action"] extends { sectionId: infer S } ? S : never }
        : { type: "none" };
    case "open_link":
      return typeof a.url === "string" && typeof a.label === "string"
        ? { type: "open_link", url: a.url, label: a.label }
        : { type: "none" };
    case "show_projects": {
      // Keep only real ids (deduplicated) so one hallucinated id can't sink the reply.
      const ids = Array.isArray(a.projectIds)
        ? [...new Set(a.projectIds.filter((id): id is string => VALID_PROJECT_IDS.includes(id as string)))]
        : [];
      return ids.length > 0 ? { type: "show_projects", projectIds: ids.slice(0, 6) } : { type: "none" };
    }
    case "show_contact":
      return { type: "show_contact" };
    default:
      return { type: "none" };
  }
}

async function callGemini(
  systemInstruction: string,
  contents: { role: "user" | "model"; parts: { text: string }[] }[]
): Promise<BotReply> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model: CHAT_MODEL,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA,
        temperature: 0.4,
        maxOutputTokens: 1024,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const raw = JSON.parse(response.text ?? "{}");
    return botReplySchema.parse({ ...raw, action: normalizeAction(raw.action) });
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  const bodyText = await request.text();
  if (bodyText.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const parsedRequest = chatRequestSchema.safeParse(body);
  if (!parsedRequest.success || parsedRequest.data.messages.at(-1)?.role !== "user") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const { locale, messages } = parsedRequest.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterSec: rateLimit.retryAfterSec },
      { status: 429 }
    );
  }

  const systemInstruction = buildSystemPrompt(locale);
  const contents = messages.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));

  const start = Date.now();
  try {
    const reply = await callGemini(systemInstruction, contents);
    return NextResponse.json(reply, { status: 200 });
  } catch {
    // One retry with an explicit nudge, per spec 07 §5's/§8's single-retry rule.
    try {
      const retryReply = await callGemini(
        `${systemInstruction}\n\nIMPORTANT: your previous response was not valid JSON matching the schema. Return valid JSON only.`,
        contents
      );
      return NextResponse.json(retryReply, { status: 200 });
    } catch (error) {
      console.error("chat upstream error", {
        status: "upstream_error",
        durationMs: Date.now() - start,
        message: error instanceof Error ? error.message : String(error),
      });
      return NextResponse.json({ error: "upstream_error" }, { status: 502 });
    }
  }
}
