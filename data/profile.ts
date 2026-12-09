import type { Profile } from "./types";

export const profile = {
  name: "Phạm Lê Thái Bảo",
  alias: "Jayce",
  displayName: "Jayce (Phạm Lê Thái Bảo)",
  roles: {
    en: ["Back-End Engineer", "Software Engineer", "AI Engineer"],
    vi: ["Kỹ sư Back-End", "Kỹ sư Phần mềm", "Kỹ sư AI"],
  },
  summary: {
    en: "Back-end engineer intern who designs for failure first: he starts from what can go wrong (a double click, a duplicate webhook, a cache that loses data) and builds systems that stay correct anyway. Currently a Software Engineer Intern (Back-End) at Alephon Viet Nam since Oct 2026, writing C#/.NET; outside work he runs TicketRush, a containerized flash-sale platform, end to end — from architecture and CI to load tests and runbooks. Uses AI coding agents in a spec-driven workflow where he owns the specs and verifies the output with tests. Spoken languages: Vietnamese (native), English (B2, upper-intermediate).",
    vi: "Thực tập sinh kỹ sư back-end với tư duy thiết kế lường trước sự cố: bắt đầu từ những gì có thể sai (người dùng bấm đúp, webhook gửi trùng, cache mất dữ liệu) và xây dựng hệ thống vẫn chạy đúng trong mọi tình huống đó. Hiện là Thực tập sinh Kỹ sư Phần mềm (Back-End) tại Alephon Việt Nam từ tháng 10/2026, làm việc với C#/.NET; ngoài giờ làm, tự vận hành trọn vẹn TicketRush — nền tảng bán vé flash-sale chạy trên container — từ kiến trúc, CI đến kiểm thử tải và runbook. Sử dụng AI coding agent theo quy trình spec-driven: tự viết spec và kiểm chứng kết quả bằng test. Ngoại ngữ: tiếng Việt (bản ngữ), tiếng Anh (B2, trung cao cấp).",
  },
  email: "pbao55185@gmail.com",
  phone: "+84 944 040 875",
  location: {
    en: "Ho Chi Minh City, Viet Nam",
    vi: "TP. Hồ Chí Minh, Việt Nam",
  },
  locationMapUrl: "https://maps.google.com/?q=Ho+Chi+Minh+City",
  education: {
    school: {
      en: "University of Science, VNU-HCM (HCMUS)",
      vi: "Trường ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    degree: {
      en: "B.Eng. in Information Technology (Software Engineering track)",
      vi: "Kỹ sư Công nghệ Thông tin (định hướng Kỹ thuật Phần mềm)",
    },
    years: "2023 – 2027 (expected)",
  },
  socials: [
    { id: "github", url: "https://github.com/JayceCoder21012005" },
    { id: "facebook", url: "https://www.facebook.com/bao.pham.26344" },
    { id: "instagram", url: "https://instagram.com/polotobo_/" },
    { id: "email", url: "mailto:pbao55185@gmail.com" },
  ],
  cvPath: "/cv/Pham_Le_Thai_Bao_CV.pdf",
  openToWork: true,
  facts: [
    { en: "📍 Ho Chi Minh City", vi: "📍 TP. Hồ Chí Minh" },
    { en: "🎓 HCMUS, 2023–2027", vi: "🎓 HCMUS, 2023–2027" },
    { en: "💼 Open to work", vi: "💼 Sẵn sàng cho cơ hội mới" },
    { en: "💻 Coding enthusiast", vi: "💻 Đam mê lập trình" },
  ],
  funFacts: [
    { en: "I love playing pool and coding", vi: "Mê chơi bi-a và viết code" },
  ],
} as const satisfies Profile;
