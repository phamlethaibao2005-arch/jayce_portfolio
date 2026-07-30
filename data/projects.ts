import type { Project } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "unihub-workshop",
    title: "UniHub Workshop",
    description: {
      en: "A production-grade platform for university-scale workshop registration, handling ~12,000 concurrent students across 24 universities with a zero-oversell seat reservation system, VNPAY payments, offline-first QR check-in, and Gemini-powered PDF summarization.",
      vi: "Nền tảng đăng ký hội thảo quy mô toàn trường, phục vụ khoảng 12.000 sinh viên đồng thời tại 24 trường đại học với hệ thống giữ chỗ zero-oversell, thanh toán VNPAY, check-in QR offline-first và tóm tắt PDF bằng Gemini.",
    },
    image: "/images/projects/unihub-workshop.png",
    video: "/images/projects/unihub-workshop.mp4",
    tech: ["nextjs", "typescript", "postgresql", "redis", "vercel"],
    liveUrl: "https://unihub-workshop-gamma.vercel.app/",
    repoUrl: "https://github.com/phamlethaibao2005-arch/Unihub-Workshop",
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
    image: "/images/projects/ai-interview-platform.png",
    tech: ["nextjs", "typescript", "firebase"],
    liveUrl: "https://ai-interview-mu-two.vercel.app/",
    repoUrl: "https://github.com/JayceCoder21012005/AI_Interview",
    year: 2025,
  },
  {
    id: "da-nang-nest",
    title: "DaNang Nest",
    description: {
      en: "A curated luxury apartment rental platform for Đà Nẵng, connecting expats and professionals with 138 quality-checked residences across 7 districts, complete with private tours, bilingual contracts, and transparent pricing.",
      vi: "Nền tảng cho thuê căn hộ cao cấp tại Đà Nẵng, kết nối người nước ngoài và chuyên gia với 138 căn hộ đã được kiểm định chất lượng trên 7 quận, kèm lịch xem nhà riêng, hợp đồng song ngữ và bảng giá minh bạch.",
    },
    image: "/images/projects/da-nang-nest.png",
    tech: ["nextjs", "typescript", "postgresql", "docker", "vercel"],
    liveUrl: "https://www.danangnest-apartment.com/",
    year: 2026,
  },
];
