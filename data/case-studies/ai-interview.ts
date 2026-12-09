import type { ExplorerItem, FlowStep } from "./types";

// Sourced from the AI_Interview repository: components/Agent.tsx,
// app/api/vapi/{generate,tool-calls}/route.ts, lib/actions/general.action.ts,
// lib/actions/auth.action.ts and constants/index.ts.

export const INTERVIEW_FLOW: FlowStep[] = [
  {
    id: "intake",
    icon: "mic",
    tech: "VAPI · intake assistant",
    title: { en: "An intake call, by voice", vi: "Cuộc gọi tiếp nhận, bằng giọng nói" },
    description: {
      en: "Instead of a form, a voice assistant asks the candidate for the role, level, tech stack, question type, and how many questions they want.",
      vi: "Thay vì điền form, một trợ lý giọng nói hỏi ứng viên về vị trí, cấp độ, công nghệ, loại câu hỏi và số lượng câu hỏi mong muốn.",
    },
  },
  {
    id: "tool-call",
    icon: "webhook",
    tech: "tool: generate_interview",
    title: { en: "The agent calls a tool", vi: "Agent gọi một tool" },
    description: {
      en: "When it has everything, the assistant invokes the generate_interview tool; a webhook route forwards the collected arguments to the generation endpoint.",
      vi: "Khi đã đủ thông tin, trợ lý gọi tool generate_interview; một webhook route chuyển các tham số thu được tới endpoint sinh câu hỏi.",
    },
  },
  {
    id: "generate",
    icon: "sparkles",
    tech: "Gemini 2.5 Flash",
    title: { en: "Voice-safe questions", vi: "Câu hỏi “đọc được” bằng giọng nói" },
    description: {
      en: "Gemini writes the questions as a JSON array — with no “/” or “*” that would trip up text-to-speech — and the interview is stored in Firestore.",
      vi: "Gemini viết câu hỏi dưới dạng mảng JSON — không chứa “/” hay “*” vốn khiến text-to-speech đọc sai — và buổi phỏng vấn được lưu vào Firestore.",
    },
  },
  {
    id: "interview",
    icon: "audio",
    tech: "Deepgram → GPT-4 → ElevenLabs",
    title: { en: "The real-time interview", vi: "Buổi phỏng vấn thời gian thực" },
    description: {
      en: "A second assistant runs the interview with the questions injected as variables: Deepgram nova-2 transcribes, GPT-4 drives the conversation, ElevenLabs speaks.",
      vi: "Một trợ lý thứ hai dẫn buổi phỏng vấn với bộ câu hỏi được truyền vào dưới dạng biến: Deepgram nova-2 chuyển giọng nói thành văn bản, GPT-4 điều khiển hội thoại, ElevenLabs đọc thành tiếng.",
    },
  },
  {
    id: "transcript",
    icon: "file-text",
    tech: "final transcripts only",
    title: { en: "A clean transcript", vi: "Bản ghi sạch" },
    description: {
      en: "Only final transcript messages are kept (partials are dropped), and scoring waits a short grace period after the call ends so the last answer isn't lost.",
      vi: "Chỉ giữ lại các đoạn transcript hoàn chỉnh (bỏ các đoạn tạm), và việc chấm điểm chờ một khoảng ngắn sau khi kết thúc cuộc gọi để không mất câu trả lời cuối cùng.",
    },
  },
  {
    id: "score",
    icon: "clipboard-check",
    tech: "generateObject + Zod",
    title: { en: "Structured, validated scoring", vi: "Chấm điểm có cấu trúc, được kiểm tra" },
    description: {
      en: "Gemini grades the transcript against a Zod schema — a fixed tuple of five named categories, strengths, areas to improve, and a final assessment — so the UI never has to guess.",
      vi: "Gemini chấm bản ghi theo một Zod schema — bộ cố định năm tiêu chí có tên, điểm mạnh, điểm cần cải thiện và nhận xét tổng kết — để giao diện không bao giờ phải đoán.",
    },
  },
];

export const SCORE_CATEGORIES = [
  { id: "communication", name: "Communication Skills", label: { en: "Communication", vi: "Giao tiếp" } },
  { id: "technical", name: "Technical Knowledge", label: { en: "Technical knowledge", vi: "Kiến thức chuyên môn" } },
  { id: "problem", name: "Problem Solving", label: { en: "Problem solving", vi: "Giải quyết vấn đề" } },
  { id: "fit", name: "Cultural Fit", label: { en: "Role fit", vi: "Mức độ phù hợp" } },
  { id: "confidence", name: "Confidence and Clarity", label: { en: "Confidence & clarity", vi: "Tự tin & rõ ràng" } },
] as const;

export const VOICE_STACK = [
  { role: { en: "Speech → text", vi: "Giọng nói → văn bản" }, value: "Deepgram nova-2" },
  { role: { en: "Conversation", vi: "Hội thoại" }, value: "OpenAI GPT-4" },
  { role: { en: "Text → speech", vi: "Văn bản → giọng nói" }, value: "ElevenLabs" },
  { role: { en: "Questions & scoring", vi: "Câu hỏi & chấm điểm" }, value: "Gemini 2.5 Flash" },
] as const;

export const INTERVIEW_SAFEGUARDS: ExplorerItem[] = [
  {
    id: "recompute",
    icon: "calculator",
    kicker: "calculateTotalScore()",
    title: { en: "The total isn't trusted to the model", vi: "Không tin con số tổng do model trả về" },
    body: {
      en: "The schema asks the model for a total, but the server ignores it: each category score is clamped to 0–100 (non-numbers count as 0) and the total is recomputed as their rounded average.",
      vi: "Schema yêu cầu model trả về điểm tổng, nhưng server bỏ qua giá trị đó: điểm từng tiêu chí được giới hạn trong khoảng 0–100 (giá trị không phải số tính là 0) và điểm tổng được tính lại bằng trung bình làm tròn.",
    },
  },
  {
    id: "quota",
    icon: "life-buoy",
    kicker: "isQuotaError() · buildFallbackFeedback()",
    title: { en: "Graceful degradation on quota limits", vi: "Xuống cấp nhẹ nhàng khi hết quota" },
    body: {
      en: "If scoring fails — a 429 / RESOURCE_EXHAUSTED quota error included — the candidate still gets a saved feedback record that honestly says why detailed feedback is missing. Never a blank page or a crash.",
      vi: "Nếu việc chấm điểm thất bại — kể cả lỗi hết quota 429 / RESOURCE_EXHAUSTED — ứng viên vẫn nhận được bản phản hồi đã lưu, nói rõ vì sao chưa có nhận xét chi tiết. Không bao giờ là trang trắng hay lỗi sập.",
    },
  },
  {
    id: "session",
    icon: "lock",
    kicker: "Firebase session cookie",
    title: { en: "Revocable sessions", vi: "Session có thể thu hồi" },
    body: {
      en: "Sign-in exchanges the Firebase ID token for an httpOnly session cookie (one week), and every server check verifies it with revocation checking turned on.",
      vi: "Khi đăng nhập, Firebase ID token được đổi thành session cookie httpOnly (một tuần), và mọi lần kiểm tra phía server đều xác thực cookie với chế độ kiểm tra thu hồi được bật.",
    },
  },
];
