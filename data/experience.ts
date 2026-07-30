import type { TimelineItem } from "./types";

export const EXPERIENCE: TimelineItem[] = [
  {
    id: "da-nang-nest-2026",
    kind: "work",
    period: "Jun 2026 – Jul 2026",
    title: {
      en: "Full-Stack Engineer — DaNang Nest",
      vi: "Kỹ sư Full-Stack — DaNang Nest",
    },
    org: { en: "Freelance Project", vi: "Dự án Freelance" },
    description: {
      en: "Built a curated luxury apartment rental platform for Đà Nẵng, connecting expats and professionals with 138 quality-checked residences across 7 districts. Implemented private tour scheduling, bilingual (EN/VI) contracts, and transparent pricing, backed by a PostgreSQL data layer and deployed via Docker on Vercel.",
      vi: "Xây dựng nền tảng cho thuê căn hộ cao cấp tại Đà Nẵng, kết nối người nước ngoài và chuyên gia với 138 căn hộ đã được kiểm định chất lượng trên 7 quận. Triển khai lịch xem nhà riêng, hợp đồng song ngữ (Anh/Việt) và bảng giá minh bạch, với nền tảng dữ liệu PostgreSQL và triển khai bằng Docker trên Vercel.",
    },
    tech: ["nextjs", "typescript", "postgresql", "docker", "vercel"],
  },
  {
    id: "unihub-2026",
    kind: "work",
    period: "Mar 2026 – May 2026",
    title: {
      en: "Software & AI Engineer — UniHub Workshop",
      vi: "Kỹ sư Phần mềm & AI — UniHub Workshop",
    },
    org: { en: "Personal Project", vi: "Dự án cá nhân" },
    description: {
      en: "Engineered a production-grade platform for university-scale workshop registration, serving ~12,000 concurrent students across 24 universities. Designed a Modular Monolith with Clean Architecture, a zero-oversell seat reservation system using atomic Redis operations and PostgreSQL optimistic locking, VNPAY payment integration, an offline-first QR check-in system, and Gemini-powered PDF summarization.",
      vi: "Xây dựng nền tảng đăng ký hội thảo quy mô toàn trường, phục vụ khoảng 12.000 sinh viên đồng thời tại 24 trường đại học. Thiết kế kiến trúc Modular Monolith theo Clean Architecture, hệ thống giữ chỗ zero-oversell bằng Redis và PostgreSQL optimistic locking, tích hợp thanh toán VNPAY, hệ thống check-in QR offline-first, cùng tính năng tóm tắt PDF bằng Gemini.",
    },
    tech: ["nextjs", "typescript", "postgresql", "redis", "vercel"],
  },
  {
    id: "ai-interview-2025",
    kind: "work",
    period: "Jan 2025 – Apr 2025",
    title: {
      en: "Full-Stack & AI Engineer — AI Interview Platform",
      vi: "Kỹ sư Full-Stack & AI — AI Interview Platform",
    },
    org: { en: "Personal Project", vi: "Dự án cá nhân" },
    description: {
      en: "Built a full-stack AI-powered mock interview platform with real-time voice interviews, auto-generated role-specific questions, and structured multi-dimensional feedback across communication, technical knowledge, problem-solving, role fit, and confidence. Designed a scalable Firestore data model with secure Firebase Auth flows and end-to-end type-safe APIs.",
      vi: "Xây dựng nền tảng phỏng vấn thử bằng AI với phỏng vấn giọng nói thời gian thực, tự sinh câu hỏi theo vai trò, và phản hồi có cấu trúc trên nhiều tiêu chí: giao tiếp, kiến thức chuyên môn, giải quyết vấn đề, sự phù hợp vai trò và sự tự tin. Thiết kế mô hình dữ liệu Firestore có thể mở rộng cùng xác thực Firebase Auth và API type-safe toàn trình.",
    },
    tech: ["nextjs", "typescript", "firebase"],
  },
  {
    id: "hcmus-2023",
    kind: "education",
    period: "2023 – 2027",
    title: {
      en: "BSc in Information Technology",
      vi: "Cử nhân Công nghệ Thông tin",
    },
    org: {
      en: "University of Science, VNU-HCM (HCMUS)",
      vi: "ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    description: {
      en: "Coursework spanning object-oriented programming, data structures and algorithms, databases, and web development, with a growing focus on full-stack and AI-powered systems.",
      vi: "Chương trình học trải rộng từ lập trình hướng đối tượng, cấu trúc dữ liệu & giải thuật, cơ sở dữ liệu đến phát triển web, với trọng tâm ngày càng rõ về hệ thống full-stack và ứng dụng AI.",
    },
  },
  {
    id: "academic-2022",
    kind: "work",
    period: "2022 – Present",
    title: {
      en: "Academic Project Developer",
      vi: "Lập trình viên Dự án Học thuật",
    },
    org: {
      en: "Coursework & Personal Projects",
      vi: "Bài tập lớn & Dự án cá nhân",
    },
    description: {
      en: "Built several software projects through coursework and personal practice — sharpening algorithmic problem-solving through competitive coding and LeetCode, and practicing the full development lifecycle with Git.",
      vi: "Xây dựng nhiều dự án phần mềm qua bài tập lớn và luyện tập cá nhân — rèn luyện tư duy giải thuật qua lập trình thi đấu và LeetCode, đồng thời thực hành trọn vẹn vòng đời phát triển phần mềm với Git.",
    },
    tech: ["typescript", "git"],
  },
];
