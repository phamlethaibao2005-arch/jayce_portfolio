import type { Profile } from "./types";

export const profile = {
  name: "Phạm Lê Thái Bảo",
  alias: "Jayce",
  displayName: "Jayce (Phạm Lê Thái Bảo)",
  roles: {
    en: ["Software Engineer", "AI Engineer", "Problem Solver"],
    vi: [
      "Kỹ sư Phần mềm",
      "Kỹ sư AI",
      "Người giải quyết vấn đề",
    ],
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
      vi: "ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    degree: {
      en: "BSc in Information Technology",
      vi: "Cử nhân Công nghệ Thông tin",
    },
    years: "2023 – 2027 (expected)",
  },
  socials: [
    { id: "github", url: "https://github.com/JayceCoder21012005" },
    { id: "facebook", url: "https://www.facebook.com/bao.pham.26344" },
    { id: "instagram", url: "https://instagram.com/polotobo_/" },
    { id: "email", url: "mailto:pbao55185@gmail.com" },
  ],
  cvPath: "/cv/pham-le-thai-bao.pdf",
  openToWork: true,
  facts: [
    { en: "📍 Ho Chi Minh City", vi: "📍 TP. Hồ Chí Minh" },
    { en: "🎓 HCMUS, 2023–2027", vi: "🎓 HCMUS, 2023–2027" },
    { en: "💼 Open to work", vi: "💼 Sẵn sàng nhận việc" },
    { en: "💻 Coding enthusiast", vi: "💻 Đam mê coding" },
  ],
  funFacts: [
    { en: "I love playing pool and coding", vi: "Thích chơi billiards và lập trình" },
  ],
} as const satisfies Profile;
