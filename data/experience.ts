import type { TimelineItem } from "./types";

export const EXPERIENCE: TimelineItem[] = [
  {
    id: "alephon-2026",
    kind: "work",
    period: { en: "Oct 2026 – Present", vi: "10/2026 – Hiện tại" },
    title: {
      en: "Software Engineer Intern (Back-End)",
      vi: "Thực tập sinh Kỹ sư Phần mềm (Back-End)",
    },
    org: {
      en: "Alephon Viet Nam · On-site, District 7, Ho Chi Minh City",
      vi: "Alephon Việt Nam · Làm việc tại văn phòng, Quận 7, TP.HCM",
    },
    description: {
      en: "Back-end intern on the company's C#/.NET team, building internal tooling and testing features in a production codebase alongside senior engineers.",
      vi: "Thực tập back-end trong đội ngũ C#/.NET của công ty: phát triển công cụ nội bộ và kiểm thử tính năng trên hệ thống đang vận hành thực tế, dưới sự hướng dẫn của các kỹ sư senior.",
    },
    highlights: [
      {
        en: "Extended the back-end team's internal Email Template module: it imports the company's Excel data file and generates SQL scripts from the selected records for each request, replacing hand-written SQL with a repeatable tool.",
        vi: "Mở rộng module Email Template nội bộ của team back-end: nhập file dữ liệu Excel của công ty và tự động sinh script SQL từ các bản ghi được chọn cho từng yêu cầu, thay thế việc viết SQL thủ công bằng một công cụ dùng lại được.",
      },
      {
        en: "Test system features under the guidance of senior engineers, learning how the team verifies and ships changes to a production codebase.",
        vi: "Kiểm thử các tính năng của hệ thống dưới sự hướng dẫn của kỹ sư senior, qua đó học cách team kiểm chứng và đưa thay đổi lên codebase production.",
      },
    ],
    tech: ["csharp", "dotnet", "sql"],
  },
  {
    id: "ticketrush-2026",
    kind: "work",
    period: { en: "Nov 2026 – Present", vi: "11/2026 – Hiện tại" },
    title: {
      en: "Back-End Engineer — TicketRush",
      vi: "Kỹ sư Back-End — TicketRush",
    },
    org: { en: "Personal Project", vi: "Dự án cá nhân" },
    description: {
      en: "A containerized flash-sale ticketing platform I run end to end — from architecture and CI to load tests and runbooks. Designed failure-first, so it stays correct through double clicks, duplicate webhooks, and a cache that loses data.",
      vi: "Nền tảng bán vé flash-sale chạy trên container, do tôi tự đảm nhận trọn vẹn — từ kiến trúc, CI đến kiểm thử tải và runbook vận hành. Hệ thống được thiết kế với tư duy lường trước sự cố, để luôn cho kết quả đúng kể cả khi người dùng bấm đúp, webhook bị gửi trùng hay cache bị mất dữ liệu.",
    },
    highlights: [
      {
        en: "Zero oversell, defended in three layers: atomic Redis Lua seat holds, conditional updates in PostgreSQL, and a unique index as the last line of defense. A k6 load test of 50 concurrent buyers — with double clicks and duplicate webhooks — finished with 0 invariant violations.",
        vi: "Không bán vượt số ghế (zero oversell) nhờ ba lớp bảo vệ: giữ ghế nguyên tử bằng Redis Lua script, cập nhật có điều kiện trong PostgreSQL và unique index làm chốt chặn cuối cùng. Bài kiểm thử tải bằng k6 với 50 người mua đồng thời, có cả bấm đúp lẫn webhook trùng lặp, kết thúc với 0 lỗi vi phạm ràng buộc dữ liệu.",
      },
      {
        en: "Planned for data loss instead of hiding it: accepted Redis AOF's ≤1 s loss window over adding replicas, and added a reconciler that rebuilds sold-seat state from PostgreSQL, the source of truth. Recorded the trade-off and wrote operational runbooks.",
        vi: "Chủ động tính trước khả năng mất dữ liệu thay vì che giấu nó: chấp nhận rủi ro mất tối đa 1 giây dữ liệu của Redis AOF thay vì bổ sung replica, đồng thời xây dựng bộ reconciler khôi phục trạng thái ghế đã bán từ PostgreSQL — nguồn dữ liệu gốc. Quyết định đánh đổi này được ghi lại thành tài liệu, kèm các runbook vận hành.",
      },
      {
        en: "Owned delivery and operations: containerized the API, worker, migrations, and web app behind Caddy with Docker Compose; traced with OpenTelemetry; GitHub Actions CI runs 1,200+ unit, integration (Testcontainers), and architecture tests plus a vulnerable-package gate. When free-tier minutes ran out, ported the pipeline to a local script.",
        vi: "Tự đảm nhận khâu triển khai và vận hành: đóng gói API, worker, migration và web thành các container chạy sau Caddy bằng Docker Compose; theo dõi hệ thống (tracing) bằng OpenTelemetry; CI trên GitHub Actions chạy hơn 1.200 bài test unit, integration (Testcontainers) và kiểm tra kiến trúc, kèm bước chặn các package có lỗ hổng bảo mật. Khi hết số phút chạy miễn phí, tôi chuyển toàn bộ pipeline sang script chạy cục bộ.",
      },
      {
        en: "Spec-driven with AI agents: split the system into 18 feature specs with acceptance criteria and a shared checklist of 12 failure scenarios, then built it with AI coding agents across 40+ pull requests — owning the specs and verifying the output with tests.",
        vi: "Phát triển theo đặc tả (spec-driven) cùng AI agent: chia hệ thống thành 18 spec tính năng có tiêu chí nghiệm thu rõ ràng và một checklist chung gồm 12 kịch bản lỗi, sau đó xây dựng bằng AI coding agent qua hơn 40 pull request. Tôi trực tiếp viết spec và kiểm chứng mọi kết quả bằng test.",
      },
    ],
    tech: [
      "csharp",
      "dotnet",
      "efcore",
      "postgresql",
      "redis",
      "nextjs",
      "docker",
      "github-actions",
      "opentelemetry",
      "k6",
    ],
  },
  {
    id: "da-nang-nest-2026",
    kind: "work",
    period: { en: "Jun 2026 – Jul 2026", vi: "06/2026 – 07/2026" },
    title: {
      en: "Freelance Full-Stack Developer (Back-End focus) — DaNang Nest",
      vi: "Lập trình viên Full-Stack Freelance (thiên về Back-End) — DaNang Nest",
    },
    org: {
      en: "Freelance · Live in production",
      vi: "Freelance · Đang hoạt động thực tế",
    },
    description: {
      en: "Delivered a property-rental platform for a real client, from requirements to deployment: a curated apartment-rental site for Đà Nẵng that connects expats and professionals with 138 quality-checked residences across 7 districts.",
      vi: "Phát triển nền tảng cho thuê căn hộ cho một khách hàng thực tế, từ khâu phân tích yêu cầu đến triển khai: website giới thiệu 138 căn hộ đã được kiểm định chất lượng tại 7 quận của Đà Nẵng, dành cho người nước ngoài và giới chuyên gia.",
    },
    highlights: [
      {
        en: "Designed the PostgreSQL data model (Prisma on Neon) and server-side search across listings.",
        vi: "Thiết kế mô hình dữ liệu PostgreSQL (Prisma trên Neon) và chức năng tìm kiếm phía server cho danh sách căn hộ.",
      },
      {
        en: "Secured the write path: bcrypt password hashing, hashed session tokens, Zod input validation, and rate limiting against brute-force logins and spam.",
        vi: "Bảo vệ luồng ghi dữ liệu: băm mật khẩu bằng bcrypt, lưu session token dưới dạng hash, kiểm tra dữ liệu đầu vào bằng Zod và giới hạn tần suất truy cập (rate limiting) để chống dò mật khẩu và spam.",
      },
      {
        en: "Built private tour scheduling, bilingual (EN/VI) contracts, and transparent pricing.",
        vi: "Xây dựng tính năng đặt lịch xem nhà riêng, hợp đồng song ngữ Anh – Việt và bảng giá minh bạch.",
      },
    ],
    tech: ["nextjs", "typescript", "prisma", "postgresql", "vercel"],
  },
  {
    id: "unihub-2026",
    kind: "work",
    period: { en: "Mar 2026 – May 2026", vi: "03/2026 – 05/2026" },
    title: {
      en: "Software & AI Engineer — UniHub Workshop",
      vi: "Kỹ sư Phần mềm & AI — UniHub Workshop",
    },
    org: { en: "Team project · 4 members", vi: "Dự án nhóm · 4 thành viên" },
    description: {
      en: "A registration and payment platform for university workshops, designed for ~12,000 students registering within the same few minutes.",
      vi: "Nền tảng đăng ký và thanh toán cho các workshop đại học, được thiết kế cho khoảng 12.000 sinh viên cùng đăng ký trong vài phút đầu.",
    },
    highlights: [
      {
        en: "Modular Monolith with Clean Architecture, with key decisions recorded as ADRs.",
        vi: "Kiến trúc Modular Monolith theo Clean Architecture, các quyết định thiết kế quan trọng được ghi lại bằng ADR.",
      },
      {
        en: "Zero-oversell seat booking using atomic Redis checks plus PostgreSQL optimistic locking.",
        vi: "Đặt chỗ không bán vượt số ghế nhờ kết hợp kiểm tra nguyên tử trên Redis với optimistic locking trong PostgreSQL.",
      },
      {
        en: "VNPAY payments with HMAC-SHA512 signatures, idempotent callbacks, and a Circuit Breaker.",
        vi: "Tích hợp thanh toán VNPAY với chữ ký HMAC-SHA512, callback idempotent (xử lý lặp lại vẫn cho cùng kết quả) và cơ chế Circuit Breaker.",
      },
      {
        en: "Offline-first QR check-in and Gemini-powered PDF summarization.",
        vi: "Check-in bằng mã QR hoạt động được cả khi mất mạng (offline-first) và tóm tắt tài liệu PDF bằng Gemini.",
      },
    ],
    tech: ["nextjs", "typescript", "postgresql", "prisma", "redis", "gemini"],
  },
  {
    id: "ai-interview-2025",
    kind: "work",
    period: { en: "Jan 2025 – Apr 2025", vi: "01/2025 – 04/2025" },
    title: {
      en: "Full-Stack & AI Engineer — AI Interview Platform",
      vi: "Kỹ sư Full-Stack & AI — AI Interview Platform",
    },
    org: { en: "Personal Project", vi: "Dự án cá nhân" },
    description: {
      en: "An AI mock-interview platform: ran role-specific interviews by voice in real time with a VAPI agent (Deepgram, GPT-4, ElevenLabs) and Gemini writing the questions, then scored transcripts as schema-validated structured JSON across communication, technical knowledge, problem-solving, role fit, and confidence.",
      vi: "Nền tảng phỏng vấn thử bằng AI: phỏng vấn bằng giọng nói theo từng vị trí trong thời gian thực với voice agent VAPI (Deepgram, GPT-4, ElevenLabs), còn Gemini đảm nhận việc soạn câu hỏi; sau đó chấm điểm bản ghi dưới dạng JSON có cấu trúc, được kiểm tra theo schema, trên các tiêu chí: giao tiếp, kiến thức chuyên môn, giải quyết vấn đề, mức độ phù hợp với vị trí và sự tự tin.",
    },
    tech: ["nextjs", "typescript", "firebase", "gemini"],
  },
  {
    id: "hcmus-2023",
    kind: "education",
    period: { en: "2023 – 2027", vi: "2023 – 2027" },
    title: {
      en: "B.Eng. in Information Technology — Software Engineering",
      vi: "Kỹ sư Công nghệ Thông tin — Kỹ thuật Phần mềm",
    },
    org: {
      en: "University of Science, VNU-HCM (HCMUS)",
      vi: "Trường ĐH Khoa học Tự nhiên, ĐHQG TP.HCM",
    },
    description: {
      en: "Software Engineering track — the coursework below, each tied to where I've put it to work.",
      vi: "Theo định hướng Kỹ thuật Phần mềm — các môn học bên dưới, mỗi môn đều gắn với nơi tôi đã áp dụng vào thực tế.",
    },
  },
  {
    id: "academic-2022",
    kind: "work",
    period: { en: "2022 – Present", vi: "2022 – Hiện tại" },
    title: {
      en: "Academic Project Developer",
      vi: "Phát triển dự án học thuật",
    },
    org: {
      en: "Coursework & Personal Projects",
      vi: "Đồ án môn học & Dự án cá nhân",
    },
    description: {
      en: "Built several software projects through coursework and personal practice — sharpening algorithmic problem-solving through competitive programming and LeetCode, and practicing the full development lifecycle with Git.",
      vi: "Thực hiện nhiều dự án phần mềm qua đồ án môn học và quá trình tự học; rèn luyện tư duy thuật toán qua lập trình thi đấu, LeetCode và thực hành trọn vẹn quy trình phát triển phần mềm với Git.",
    },
    tech: ["typescript", "git"],
  },
];
