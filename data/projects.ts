import type { Project } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "swellbrew",
    title: "SwellBrew Coffee Shop",
    description: {
      en: "A modern, responsive landing page for a coffee brand, built with a focus on clean UI and smooth animation.",
      vi: "Trang landing page hiện đại, responsive cho một thương hiệu cà phê, tập trung vào giao diện gọn gàng và chuyển động mượt mà.",
    },
    // Placeholder path — no screenshot exists yet (see plan's "Out of scope").
    image: "/images/projects/swellbrew.webp",
    tech: ["html", "css", "javascript"],
    liveUrl: "https://swellbrew.netlify.app",
    year: 2024,
  },
  {
    id: "happy-smile-365",
    title: "Happy Smile 365",
    description: {
      en: "A full-stack dental clinic system with appointment booking, email notifications, and image uploads.",
      vi: "Hệ thống quản lý phòng khám nha khoa full-stack với đặt lịch hẹn, thông báo email và tải ảnh lên.",
    },
    image: "/images/projects/happy-smile-365.webp",
    tech: ["react", "vite", "tailwindcss", "firebase", "nodejs"],
    liveUrl: "https://happysmile365.netlify.app",
    featured: true,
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
