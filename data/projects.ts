import type { Project } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "unihub-workshop",
    title: "UniHub Workshop",
    description: {
      en: "A production-grade platform for university-scale workshop registration, handling ~12,000 concurrent students across 24 universities with a zero-oversell seat reservation system, VNPAY payments, offline-first QR check-in, and Gemini-powered PDF summarization.",
      vi: "Nền tảng đăng ký hội thảo quy mô toàn trường, phục vụ khoảng 12.000 sinh viên đồng thời tại 24 trường đại học với hệ thống giữ chỗ zero-oversell, thanh toán VNPAY, check-in QR offline-first và tóm tắt PDF bằng Gemini.",
    },
    // Placeholder path — no screenshot exists yet (see plan's "Out of scope").
    image: "/images/projects/unihub-workshop.webp",
    tech: ["nextjs", "typescript", "postgresql", "redis", "vercel"],
    featured: true,
    year: 2026,
  },
  {
    id: "ai-interview-platform",
    title: "AI Interview Platform",
    description: {
      en: "A full-stack AI-powered mock interview platform that runs real-time voice interviews, generates role-specific questions, and returns structured, multi-dimensional feedback on communication, technical knowledge, problem-solving, role fit, and confidence.",
      vi: "Nền tảng phỏng vấn thử bằng AI, thực hiện phỏng vấn giọng nói thời gian thực, tự sinh câu hỏi theo vai trò, và trả về phản hồi có cấu trúc trên nhiều tiêu chí: giao tiếp, kiến thức chuyên môn, giải quyết vấn đề, sự phù hợp vai trò và sự tự tin.",
    },
    image: "/images/projects/ai-interview-platform.webp",
    tech: ["nextjs", "typescript", "firebase"],
    year: 2025,
  },
  {
    id: "portfolio-v2",
    title: "Portfolio v2",
    description: {
      en: "This very portfolio, rebuilt on Next.js 16 with TypeScript, Tailwind v4, shadcn/ui, next-intl, and a Gemini-powered chatbot.",
      vi: "Chính là trang portfolio này, được xây dựng lại trên Next.js 16 với TypeScript, Tailwind v4, shadcn/ui, next-intl và chatbot dùng Gemini.",
    },
    image: "/images/projects/portfolio-v2.webp",
    tech: ["nextjs", "typescript", "tailwindcss"],
    year: 2026,
  },
];
