import type { TimelineItem } from "./types";

export const EXPERIENCE: TimelineItem[] = [
  {
    id: "capstone-2025",
    kind: "work",
    period: "2025",
    title: {
      en: "Full-Stack Capstone Project",
      vi: "Đồ án tốt nghiệp Full-Stack",
    },
    org: {
      en: "University of Science, VNU-HCM",
      vi: "Trường ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    description: {
      en: "Led development of a full-stack web app for my capstone project — owned the system architecture, built the front-end (React, Tailwind CSS) and back-end (Node.js, Firebase), and shipped features like authentication and database management.",
      vi: "Dẫn dắt phát triển một ứng dụng web full-stack cho đồ án tốt nghiệp — phụ trách kiến trúc hệ thống, xây dựng front-end (React, Tailwind CSS) và back-end (Node.js, Firebase), triển khai các tính năng như xác thực người dùng và quản lý cơ sở dữ liệu.",
    },
    tech: ["react", "nodejs", "firebase", "tailwindcss"],
  },
  {
    id: "freelance-2024",
    kind: "work",
    period: "2024",
    title: {
      en: "Freelance Web Developer",
      vi: "Lập trình viên Web Freelance",
    },
    org: { en: "Upwork / Freelance", vi: "Upwork / Tự do" },
    description: {
      en: "Worked directly with clients to build responsive, user-friendly websites — from requirements and design mockups to deployment, using modern web tooling to deliver quality on schedule.",
      vi: "Làm việc trực tiếp với khách hàng để xây dựng các trang web responsive, thân thiện với người dùng — từ thu thập yêu cầu, thiết kế mockup đến triển khai, sử dụng công cụ web hiện đại để đảm bảo chất lượng đúng tiến độ.",
    },
    tech: ["html", "css", "javascript"],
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
      en: "Coursework spanning software engineering, databases, and web/mobile development, with a growing focus on full-stack architecture.",
      vi: "Chương trình học trải rộng từ kỹ thuật phần mềm, cơ sở dữ liệu đến phát triển web/di động, với trọng tâm ngày càng rõ về kiến trúc full-stack.",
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
      en: "Built several web and mobile applications through coursework and personal projects — practicing the full development lifecycle, version control with Git, and turning theory into working software.",
      vi: "Xây dựng nhiều ứng dụng web và di động qua các bài tập lớn và dự án cá nhân — thực hành trọn vẹn vòng đời phát triển phần mềm, quản lý phiên bản với Git, và biến lý thuyết thành phần mềm hoạt động thực tế.",
    },
    tech: ["react-native", "typescript", "git"],
  },
];
