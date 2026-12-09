import type { Project } from "./types";

const SHOT = { width: 1919, height: 1079 } as const;

export const PROJECTS: Project[] = [
  {
    id: "ticketrush",
    title: "TicketRush",
    tagline: {
      en: "A flash-sale ticketing platform that never sells the same seat twice.",
      vi: "Nền tảng bán vé flash-sale không bao giờ bán trùng một chiếc ghế.",
    },
    description: {
      en: "A flash-sale ticketing platform built failure-first: zero oversell defended in three layers (Redis Lua, PostgreSQL conditional updates, a unique index), load-tested with k6 with 0 invariant violations, and shipped with Docker Compose, OpenTelemetry, and 1,200+ automated tests in CI.",
      vi: "Nền tảng bán vé flash-sale được thiết kế với tư duy lường trước sự cố: chống bán vượt số ghế bằng ba lớp bảo vệ (Redis Lua, cập nhật có điều kiện trong PostgreSQL, unique index), kiểm thử tải bằng k6 với 0 lỗi vi phạm ràng buộc dữ liệu, triển khai bằng Docker Compose, OpenTelemetry và hơn 1.200 bài test tự động trong CI.",
    },
    overview: {
      en: "When thousands of buyers hit “Buy” in the same second, the hard part isn't speed — it's staying correct. TicketRush starts from everything that can go wrong (a double click, a duplicate payment webhook, a cache that loses data) and is built so that no seat is ever sold twice and no ticket tier ever exceeds its capacity. I run it end to end: architecture, CI, load tests, observability, and the runbooks for when things break.",
      vi: "Khi hàng nghìn người cùng bấm “Mua vé” trong một giây, cái khó không nằm ở tốc độ mà ở việc giữ cho dữ liệu luôn đúng. TicketRush bắt đầu từ mọi thứ có thể xảy ra sai — người dùng bấm đúp, webhook thanh toán gửi trùng, cache mất dữ liệu — và được xây dựng để không ghế nào bị bán hai lần, không hạng vé nào bán vượt sức chứa. Tôi tự đảm nhận toàn bộ: kiến trúc, CI, kiểm thử tải, quan sát hệ thống và runbook xử lý sự cố.",
    },
    period: { en: "Nov 2026 – Present", vi: "11/2026 – Hiện tại" },
    role: {
      en: "Back-End Engineer · Solo, end to end",
      vi: "Kỹ sư Back-End · Tự thực hiện toàn bộ",
    },
    status: "in-progress",
    image: "/images/projects/ticket_rush.png",
    tech: [
      "dotnet",
      "csharp",
      "postgresql",
      "redis",
      "docker",
      "nextjs",
      "efcore",
      "opentelemetry",
      "k6",
      "github-actions",
    ],
    stackExtras: ["ASP.NET Core", ".NET Aspire", "Redis Lua", "Caddy", "Testcontainers", "Grafana Tempo"],
    stats: [
      { value: 0, label: { en: "invariant violations under load", vi: "lỗi vi phạm ràng buộc khi chịu tải" } },
      { value: 2000, label: { en: "virtual buyers at sale open", vi: "người mua ảo lúc mở bán" } },
      { value: 292.4, decimals: 1, label: { en: "requests / second at the spike", vi: "request / giây lúc cao điểm" } },
      { value: 1200, suffix: "+", label: { en: "automated tests in CI", vi: "bài test tự động trong CI" } },
      { value: 18, label: { en: "feature specs with acceptance criteria", vi: "spec tính năng có tiêu chí nghiệm thu" } },
      { value: 40, suffix: "+", label: { en: "pull requests with AI agents", vi: "pull request cùng AI agent" } },
    ],
    features: [
      {
        title: { en: "Zero oversell, in three layers", vi: "Không bán vượt ghế, ba lớp bảo vệ" },
        description: {
          en: "Atomic Redis Lua seat holds, conditional updates in PostgreSQL, and a unique index as the last line of defense. Any one layer can fail and the invariant still holds.",
          vi: "Giữ ghế nguyên tử bằng Redis Lua script, cập nhật có điều kiện trong PostgreSQL và unique index làm chốt chặn cuối cùng. Một lớp có hỏng thì ràng buộc dữ liệu vẫn được giữ vững.",
        },
      },
      {
        title: { en: "A fair, transparent waiting room", vi: "Phòng chờ công bằng, minh bạch" },
        description: {
          en: "Buyers join a pre-queue before the sale opens, then poll at the pace the server tells them — with per-user limits on the waiting room, holds, and checkout.",
          vi: "Người mua vào hàng chờ trước giờ mở bán, sau đó hỏi lại trạng thái theo nhịp do server quy định — kèm giới hạn theo từng người dùng cho phòng chờ, giữ ghế và thanh toán.",
        },
      },
      {
        title: { en: "Idempotent payments", vi: "Thanh toán idempotent" },
        description: {
          en: "Payment webhooks can arrive three times in parallel and again minutes later — each order still issues its tickets exactly once, driven by a transactional outbox.",
          vi: "Webhook thanh toán có thể đến ba lần cùng lúc rồi lặp lại vài phút sau — mỗi đơn hàng vẫn chỉ phát hành vé đúng một lần, nhờ cơ chế transactional outbox.",
        },
      },
      {
        title: { en: "Planned for data loss", vi: "Chủ động tính trước việc mất dữ liệu" },
        description: {
          en: "Accepted Redis AOF's ≤1 s loss window instead of adding replicas, and built a reconciler that rebuilds sold-seat state from PostgreSQL, the source of truth. The trade-off is written down, with runbooks.",
          vi: "Chấp nhận rủi ro mất tối đa 1 giây dữ liệu của Redis AOF thay vì thêm replica, đồng thời xây dựng bộ reconciler khôi phục trạng thái ghế đã bán từ PostgreSQL — nguồn dữ liệu gốc. Quyết định đánh đổi được ghi lại kèm runbook.",
        },
      },
      {
        title: { en: "Rotating QR tickets & gate scanning", vi: "Vé QR tự đổi mã & soát vé tại cổng" },
        description: {
          en: "Each ticket's QR code rotates every 15 seconds, so a screenshot can't be reused; gate staff scan tickets with a dedicated role.",
          vi: "Mã QR trên mỗi vé tự đổi sau 15 giây nên ảnh chụp màn hình không thể dùng lại; nhân viên soát vé quét mã bằng một vai trò riêng.",
        },
      },
      {
        title: { en: "Organizer & admin consoles", vi: "Trang quản lý cho nhà tổ chức & quản trị viên" },
        description: {
          en: "Organizers draft, publish, and track events; admins manage users and roles, organizer applications, orders, failed outbox messages, risk flags, and an audit log.",
          vi: "Nhà tổ chức tạo nháp, xuất bản và theo dõi sự kiện; quản trị viên quản lý người dùng và vai trò, đơn đăng ký nhà tổ chức, đơn hàng, outbox lỗi, cờ rủi ro và nhật ký hệ thống.",
        },
      },
      {
        title: { en: "Delivery & observability", vi: "Triển khai & quan sát hệ thống" },
        description: {
          en: "API, worker, migrations, and web containerized behind Caddy with Docker Compose; every purchase traced end to end with OpenTelemetry; GitHub Actions CI with a vulnerable-package gate, later ported to a local script when free-tier minutes ran out.",
          vi: "API, worker, migration và web được đóng gói thành container chạy sau Caddy bằng Docker Compose; mỗi lượt mua được trace từ đầu đến cuối bằng OpenTelemetry; CI trên GitHub Actions có bước chặn package lỗ hổng, sau đó chuyển sang script chạy cục bộ khi hết số phút miễn phí.",
        },
      },
      {
        title: { en: "Spec-driven with AI agents", vi: "Phát triển theo spec cùng AI agent" },
        description: {
          en: "18 feature specs with acceptance criteria and a shared checklist of 12 failure scenarios, built with AI coding agents across 40+ pull requests — I own the specs and verify the output with tests.",
          vi: "18 spec tính năng có tiêu chí nghiệm thu và một checklist chung gồm 12 kịch bản lỗi, được xây dựng cùng AI coding agent qua hơn 40 pull request — tôi viết spec và kiểm chứng kết quả bằng test.",
        },
      },
    ],
    gallery: [
      {
        src: "/images/projects/ticket_rush.png",
        ...SHOT,
        alt: { en: "TicketRush home page", vi: "Trang chủ TicketRush" },
        caption: { en: "Home — trending events and search", vi: "Trang chủ — sự kiện nổi bật và tìm kiếm" },
      },
      {
        src: "/images/projects/ticket_info.png",
        width: 1919,
        height: 898,
        alt: { en: "Event detail page", vi: "Trang chi tiết sự kiện" },
        caption: { en: "Event detail — schedule, venue, and pricing", vi: "Chi tiết sự kiện — lịch diễn, địa điểm và giá vé" },
      },
      {
        src: "/images/projects/my_ticket.png",
        width: 1919,
        height: 900,
        alt: { en: "My tickets page", vi: "Trang vé của tôi" },
        caption: { en: "My tickets — upcoming and past events", vi: "Vé của tôi — sự kiện sắp diễn ra và đã qua" },
      },
      {
        src: "/images/projects/ticket_scanning.png",
        ...SHOT,
        alt: { en: "Ticket with rotating QR code", vi: "Vé với mã QR tự đổi" },
        caption: { en: "Ticket — QR code rotates every 15 s", vi: "Vé điện tử — mã QR tự đổi sau mỗi 15 giây" },
      },
      {
        src: "/images/projects/ticket_organizer_page.png",
        ...SHOT,
        alt: { en: "Organizer events console", vi: "Trang quản lý sự kiện của nhà tổ chức" },
        caption: { en: "Organizer console — drafts, published, and ended events", vi: "Trang nhà tổ chức — sự kiện nháp, đã xuất bản và đã kết thúc" },
      },
      {
        src: "/images/projects/ticket_admin.png",
        ...SHOT,
        alt: { en: "Admin users console", vi: "Trang quản trị người dùng" },
        caption: { en: "Admin console — users and roles", vi: "Trang quản trị — người dùng và vai trò" },
      },
      {
        src: "/images/projects/metric_1.png",
        ...SHOT,
        alt: { en: "Load lab report: machine and scenarios", vi: "Báo cáo phòng thí nghiệm tải: máy đo và kịch bản" },
        caption: { en: "Load lab — machine and scenario results", vi: "Phòng thí nghiệm tải — máy đo và kết quả kịch bản" },
      },
      {
        src: "/images/projects/metric_2.png",
        width: 1919,
        height: 950,
        alt: { en: "Load lab report: invariants, soak, and chaos", vi: "Báo cáo tải: ràng buộc dữ liệu, chạy dài và sự cố" },
        caption: { en: "Load lab — invariants, soak, and injected faults", vi: "Phòng thí nghiệm tải — ràng buộc dữ liệu, chạy dài và sự cố chủ động" },
      },
      {
        src: "/images/projects/metric_3.png",
        ...SHOT,
        alt: { en: "Load lab report: trace and post-mortems", vi: "Báo cáo tải: trace và bài học sự cố" },
        caption: { en: "Load lab — one purchase, one trace; what broke", vi: "Phòng thí nghiệm tải — một lượt mua, một trace; những gì đã hỏng" },
      },
    ],
    caseStudy: "ticketrush",
    repoUrl: "https://github.com/JayceCoder21012005/Ticketrust",
    featured: true,
    year: 2026,
  },
  {
    id: "unihub-workshop",
    title: "UniHub Workshop",
    tagline: {
      en: "Workshop registration and payments for ~12,000 students — without overselling a seat.",
      vi: "Đăng ký và thanh toán workshop cho khoảng 12.000 sinh viên — không bán vượt một chỗ nào.",
    },
    description: {
      en: "A registration and payment platform for university workshops designed for ~12,000 students hitting registration in the same few minutes, with zero-oversell booking (atomic Redis checks + PostgreSQL optimistic locking), VNPAY payments, offline-first QR check-in, and Gemini-powered PDF summarization.",
      vi: "Nền tảng đăng ký và thanh toán workshop được thiết kế cho khoảng 12.000 sinh viên cùng đổ vào trong vài phút mở cổng đăng ký, với cơ chế đặt chỗ không bán vượt số ghế (Redis + PostgreSQL optimistic locking), thanh toán VNPAY, check-in QR hoạt động cả khi mất mạng và tóm tắt PDF bằng Gemini.",
    },
    overview: {
      en: "UniHub handles the moment registration opens and every student tries to grab the same few seats. It's a Modular Monolith built with Clean Architecture, with each key design decision recorded as an ADR — so the system stays easy to reason about as it grows.",
      vi: "UniHub xử lý khoảnh khắc cổng đăng ký vừa mở và mọi sinh viên cùng tranh nhau vài chỗ ngồi ít ỏi. Hệ thống là một Modular Monolith xây dựng theo Clean Architecture, mỗi quyết định thiết kế quan trọng đều được ghi lại bằng ADR — để hệ thống vẫn dễ hiểu, dễ bảo trì khi ngày càng lớn.",
    },
    period: { en: "Mar 2026 – May 2026", vi: "03/2026 – 05/2026" },
    role: { en: "Software & AI Engineer · team of 4", vi: "Kỹ sư Phần mềm & AI · nhóm 4 người" },
    status: "completed",
    image: "/images/projects/unihub-workshop.png",
    video: "/images/projects/unihub-workshop.mp4",
    tech: ["nextjs", "typescript", "postgresql", "prisma", "redis", "gemini", "vercel"],
    stackExtras: ["VNPAY", "Upstash QStash", "Better-Auth", "Resend", "Vitest", "Clean Architecture"],
    stats: [
      { value: 12000, prefix: "~", label: { en: "students in the design load", vi: "sinh viên trong tải thiết kế" } },
      { value: 6, label: { en: "business modules", vi: "module nghiệp vụ" } },
      { value: 5, label: { en: "architecture decision records", vi: "bản ghi quyết định kiến trúc (ADR)" } },
      { value: 74, label: { en: "automated test cases", vi: "test case tự động" } },
    ],
    features: [
      {
        title: { en: "Modular Monolith + Clean Architecture", vi: "Modular Monolith + Clean Architecture" },
        description: {
          en: "Clear module boundaries and dependency rules, with key decisions documented as ADRs.",
          vi: "Ranh giới module và quy tắc phụ thuộc rõ ràng, các quyết định quan trọng được ghi lại bằng ADR.",
        },
      },
      {
        title: { en: "Zero-oversell booking", vi: "Đặt chỗ không bán vượt" },
        description: {
          en: "Atomic Redis checks absorb the rush; PostgreSQL optimistic locking guarantees the final count.",
          vi: "Kiểm tra nguyên tử trên Redis hấp thụ lượng truy cập dồn dập; optimistic locking trong PostgreSQL đảm bảo con số cuối cùng luôn đúng.",
        },
      },
      {
        title: { en: "VNPAY payments", vi: "Thanh toán VNPAY" },
        description: {
          en: "HMAC-SHA512 signed requests, idempotent callbacks, and a Circuit Breaker so a slow gateway can't take the platform down.",
          vi: "Request được ký bằng HMAC-SHA512, callback idempotent và Circuit Breaker để cổng thanh toán chậm không kéo sập cả hệ thống.",
        },
      },
      {
        title: { en: "Offline-first QR check-in", vi: "Check-in QR offline-first" },
        description: {
          en: "Check-in keeps working when the venue's network doesn't, and syncs once it's back.",
          vi: "Check-in vẫn hoạt động khi mạng tại hội trường chập chờn và tự đồng bộ khi có mạng trở lại.",
        },
      },
      {
        title: { en: "Gemini PDF summaries", vi: "Tóm tắt PDF bằng Gemini" },
        description: {
          en: "Workshop materials are summarized with Gemini so students can decide quickly what to attend.",
          vi: "Tài liệu workshop được tóm tắt bằng Gemini để sinh viên nhanh chóng chọn được buổi phù hợp.",
        },
      },
    ],
    gallery: [
      {
        src: "/images/projects/unihub-workshop.png",
        width: 1919,
        height: 937,
        alt: { en: "UniHub Workshop home page", vi: "Trang chủ UniHub Workshop" },
        caption: { en: "Workshop catalogue", vi: "Danh sách workshop" },
      },
    ],
    liveUrl: "https://unihub-workshop-gamma.vercel.app/",
    caseStudy: "unihub",
    repoUrl: "https://github.com/phamlethaibao2005-arch/Unihub-Workshop",
    featured: true,
    year: 2026,
  },
  {
    id: "ai-interview-platform",
    title: "AI Interview Platform",
    tagline: {
      en: "Practice real interviews out loud, then get structured, honest feedback.",
      vi: "Luyện phỏng vấn bằng giọng nói như thật, nhận phản hồi rõ ràng và có cấu trúc.",
    },
    description: {
      en: "An AI mock-interview platform that runs role-specific interviews by voice in real time — a VAPI agent with Deepgram, GPT-4, and ElevenLabs in the loop, and Gemini writing the questions — then scores transcripts as schema-validated structured JSON across communication, technical knowledge, problem-solving, role fit, and confidence.",
      vi: "Nền tảng phỏng vấn thử bằng AI, phỏng vấn bằng giọng nói theo từng vị trí trong thời gian thực — voice agent VAPI kết hợp Deepgram, GPT-4 và ElevenLabs, còn Gemini đảm nhận việc soạn câu hỏi — rồi chấm điểm bản ghi dưới dạng JSON có cấu trúc trên các tiêu chí: giao tiếp, kiến thức chuyên môn, giải quyết vấn đề, mức độ phù hợp với vị trí và sự tự tin.",
    },
    overview: {
      en: "A voice agent runs the interview while LLMs generate role-specific questions and grade the transcript afterwards. The tricky part was making LLM output dependable: every score comes back as schema-validated JSON, so the UI never has to guess.",
      vi: "Voice agent dẫn dắt buổi phỏng vấn, còn LLM sinh câu hỏi theo từng vị trí và chấm điểm bản ghi sau đó. Phần khó nhất là khiến đầu ra của LLM đáng tin cậy: mọi điểm số đều trả về dưới dạng JSON được kiểm tra theo schema, để giao diện không bao giờ phải đoán.",
    },
    period: { en: "Jan 2025 – Apr 2025", vi: "01/2025 – 04/2025" },
    role: { en: "Full-Stack & AI Engineer", vi: "Kỹ sư Full-Stack & AI" },
    status: "completed",
    image: "/images/projects/ai-interview-platform.png",
    tech: ["nextjs", "typescript", "firebase", "gemini"],
    stackExtras: ["VAPI", "Deepgram", "OpenAI GPT-4", "ElevenLabs", "Firestore", "Zod"],
    stats: [
      { value: 5, label: { en: "scoring categories", vi: "tiêu chí chấm điểm" } },
      { value: 4, label: { en: "AI services orchestrated", vi: "dịch vụ AI được điều phối" } },
      { value: 2, label: { en: "voice assistants (intake + interviewer)", vi: "trợ lý giọng nói (tiếp nhận + phỏng vấn)" } },
    ],
    features: [
      {
        title: { en: "Real-time voice interviews", vi: "Phỏng vấn bằng giọng nói thời gian thực" },
        description: {
          en: "A VAPI voice agent conducts the interview conversationally, in real time — Deepgram listens, GPT-4 talks, ElevenLabs speaks.",
          vi: "Voice agent VAPI dẫn dắt buổi phỏng vấn theo dạng hội thoại, trong thời gian thực — Deepgram nghe, GPT-4 hội thoại, ElevenLabs đọc thành tiếng.",
        },
      },
      {
        title: { en: "Role-specific questions", vi: "Câu hỏi theo từng vị trí" },
        description: {
          en: "Gemini 2.5 Flash writes questions tailored to the role, level, and tech stack — phrased so text-to-speech reads them cleanly.",
          vi: "Gemini 2.5 Flash soạn câu hỏi phù hợp với vị trí, cấp độ và công nghệ ứng tuyển — diễn đạt sao cho text-to-speech đọc trôi chảy.",
        },
      },
      {
        title: { en: "Structured, schema-validated scoring", vi: "Chấm điểm có cấu trúc, kiểm tra theo schema" },
        description: {
          en: "Transcripts are graded on communication, technical knowledge, problem-solving, role fit, and confidence — returned as validated JSON.",
          vi: "Bản ghi được chấm trên các tiêu chí giao tiếp, kiến thức chuyên môn, giải quyết vấn đề, mức độ phù hợp và sự tự tin — trả về dưới dạng JSON đã được kiểm tra.",
        },
      },
      {
        title: { en: "Secure accounts & history", vi: "Tài khoản bảo mật & lịch sử" },
        description: {
          en: "Firebase Auth and a Firestore data model keep each candidate's interviews and feedback.",
          vi: "Firebase Auth và mô hình dữ liệu Firestore lưu lại các buổi phỏng vấn và phản hồi của từng ứng viên.",
        },
      },
    ],
    gallery: [
      {
        src: "/images/projects/ai-interview-platform.png",
        width: 1919,
        height: 936,
        alt: { en: "AI Interview Platform dashboard", vi: "Giao diện AI Interview Platform" },
        caption: { en: "Interview dashboard", vi: "Bảng điều khiển phỏng vấn" },
      },
    ],
    liveUrl: "https://ai-interview-mu-two.vercel.app/",
    caseStudy: "ai-interview",
    repoUrl: "https://github.com/JayceCoder21012005/AI_Interview",
    year: 2025,
  },
  {
    id: "da-nang-nest",
    title: "DaNang Nest",
    tagline: {
      en: "A live apartment-rental platform, delivered for a real client.",
      vi: "Nền tảng cho thuê căn hộ đang hoạt động thực tế, xây dựng cho khách hàng thật.",
    },
    description: {
      en: "A live apartment-rental platform built for a real client: 138 quality-checked residences across 7 districts of Đà Nẵng, with server-side search, private tour scheduling, bilingual contracts, and a secured write path (bcrypt, hashed session tokens, rate limiting).",
      vi: "Nền tảng cho thuê căn hộ đang hoạt động thực tế, xây dựng cho khách hàng thật: 138 căn hộ đã được kiểm định tại 7 quận của Đà Nẵng, có tìm kiếm phía server, đặt lịch xem nhà riêng, hợp đồng song ngữ và luồng ghi dữ liệu được bảo mật (bcrypt, session token dạng hash, rate limiting).",
    },
    overview: {
      en: "I took DaNang Nest from requirements to production for a real client: a curated rental site connecting expats and professionals with quality-checked apartments in Đà Nẵng. My focus was the back end — the data model, search, and a write path that holds up against abuse.",
      vi: "Tôi đưa DaNang Nest từ khâu phân tích yêu cầu đến khi chạy thực tế cho một khách hàng thật: website cho thuê căn hộ chọn lọc, kết nối người nước ngoài và giới chuyên gia với các căn hộ đã được kiểm định tại Đà Nẵng. Trọng tâm của tôi là back-end — mô hình dữ liệu, tìm kiếm và một luồng ghi dữ liệu đủ vững trước các hành vi lạm dụng.",
    },
    period: { en: "Jun 2026 – Jul 2026", vi: "06/2026 – 07/2026" },
    role: {
      en: "Freelance Full-Stack Developer (Back-End focus)",
      vi: "Lập trình viên Full-Stack Freelance (thiên về Back-End)",
    },
    status: "live",
    image: "/images/projects/da-nang-nest.png",
    tech: ["nextjs", "typescript", "prisma", "postgresql", "vercel"],
    stackExtras: ["Neon", "Zod", "bcrypt"],
    stats: [
      { value: 138, label: { en: "quality-checked residences", vi: "căn hộ đã kiểm định" } },
      { value: 7, label: { en: "districts covered", vi: "quận được phủ sóng" } },
      { value: 2, label: { en: "contract languages (EN / VI)", vi: "ngôn ngữ hợp đồng (Anh / Việt)" } },
    ],
    features: [
      {
        title: { en: "Data model & server-side search", vi: "Mô hình dữ liệu & tìm kiếm phía server" },
        description: {
          en: "A PostgreSQL schema (Prisma on Neon) with server-side search and filtering across listings.",
          vi: "Lược đồ PostgreSQL (Prisma trên Neon) cùng chức năng tìm kiếm và lọc căn hộ phía server.",
        },
      },
      {
        title: { en: "A secured write path", vi: "Luồng ghi dữ liệu được bảo mật" },
        description: {
          en: "bcrypt password hashing, hashed session tokens, Zod input validation, and rate limiting against brute-force logins and spam.",
          vi: "Băm mật khẩu bằng bcrypt, session token lưu dạng hash, kiểm tra đầu vào bằng Zod và rate limiting chống dò mật khẩu cũng như spam.",
        },
      },
      {
        title: { en: "Tours, contracts & pricing", vi: "Lịch xem nhà, hợp đồng & bảng giá" },
        description: {
          en: "Private tour scheduling, bilingual (EN/VI) contracts, and transparent pricing.",
          vi: "Đặt lịch xem nhà riêng, hợp đồng song ngữ Anh – Việt và bảng giá minh bạch.",
        },
      },
    ],
    gallery: [
      {
        src: "/images/projects/da-nang-nest.png",
        width: 1902,
        height: 936,
        alt: { en: "DaNang Nest home page", vi: "Trang chủ DaNang Nest" },
        caption: { en: "Home — curated residences", vi: "Trang chủ — căn hộ chọn lọc" },
      },
    ],
    liveUrl: "https://www.danangnest-apartment.com/",
    caseStudy: "da-nang-nest",
    year: 2026,
  },
];

export function getProject(id: string) {
  return PROJECTS.find((project) => project.id === id);
}
