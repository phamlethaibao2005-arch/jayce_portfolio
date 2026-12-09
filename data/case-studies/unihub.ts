import type { Decision, ExplorerItem, FlowStep } from "./types";

// Sourced from the UniHub Workshop repository: blueprint/proposal.md,
// blueprint/design.md (ADR-001…005), docs/PROJECT_SUMMARY.md,
// scripts/load-test.ts and the *.test.ts files. Targets are the design
// targets from the proposal, not production measurements.

export const UNIHUB_TARGETS = [
  { value: "12,000", label: { en: "students in the first 10 minutes (60% in the first 3)", vi: "sinh viên trong 10 phút đầu (60% trong 3 phút đầu)" } },
  { value: "0", label: { en: "oversold seats, under any condition", vi: "ghế bán vượt, trong mọi điều kiện" } },
  { value: "< 500 ms", label: { en: "registration response time (P95)", vi: "thời gian phản hồi đăng ký (P95)" } },
  { value: "100%", label: { en: "check-in availability with no network", vi: "check-in hoạt động khi mất mạng" } },
  { value: "< 30 s", label: { en: "to sync offline check-ins once back online", vi: "để đồng bộ check-in offline khi có mạng lại" } },
  { value: "100%", label: { en: "uptime for non-payment features when the gateway is down", vi: "uptime cho tính năng không liên quan thanh toán khi cổng thanh toán sập" } },
] as const;

export const UNIHUB_MODULES: ExplorerItem[] = [
  {
    id: "registration",
    icon: "ticket",
    kicker: "modules/registration",
    title: { en: "Registration", vi: "Đăng ký" },
    body: {
      en: "Owns the seat race. SeatManager reserves a seat with an atomic Redis DECR and rolls back with INCR if the count goes negative; the workshop row's version column is the optimistic-locking safety net in PostgreSQL.",
      vi: "Phụ trách cuộc đua giành ghế. SeatManager giữ chỗ bằng lệnh DECR nguyên tử trên Redis và hoàn lại bằng INCR nếu số ghế âm; cột version của workshop là lưới an toàn optimistic locking trong PostgreSQL.",
    },
    bullets: [
      { en: "@@unique([userId, workshopId]) blocks double registration at the database", vi: "@@unique([userId, workshopId]) chặn đăng ký trùng ngay tại cơ sở dữ liệu" },
      { en: "Emits RegistrationConfirmed / Cancelled domain events", vi: "Phát domain event RegistrationConfirmed / Cancelled" },
      { en: "Live seat count streamed to the page over SSE", vi: "Số ghế còn lại được đẩy realtime xuống trang qua SSE" },
    ],
    tags: ["Redis DECR", "Optimistic locking", "SSE"],
  },
  {
    id: "payment",
    icon: "credit-card",
    kicker: "modules/payment",
    title: { en: "Payment", vi: "Thanh toán" },
    body: {
      en: "VNPAY behind a port (IPaymentGateway) and a Circuit Breaker decorator. Every request carries a client-generated idempotency key; callbacks are verified with HMAC-SHA512 and deduplicated by transaction reference.",
      vi: "VNPAY được đặt sau một port (IPaymentGateway) và decorator Circuit Breaker. Mỗi request mang idempotency key do client sinh ra; callback được xác thực bằng HMAC-SHA512 và chống trùng theo mã giao dịch.",
    },
    bullets: [
      { en: "Two layers against double charges: IdempotencyRecord (24 h) + unique idempotencyKey / vnpayTxnRef", vi: "Hai lớp chống trừ tiền trùng: IdempotencyRecord (24 giờ) + unique idempotencyKey / vnpayTxnRef" },
      { en: "Reconciliation cron re-checks payments stuck in PENDING for over 15 minutes", vi: "Cron đối soát kiểm tra lại các giao dịch PENDING quá 15 phút" },
    ],
    tags: ["Decorator", "Adapter", "HMAC-SHA512", "Idempotency"],
  },
  {
    id: "checkin",
    icon: "scan",
    kicker: "modules/checkin",
    title: { en: "Check-in", vi: "Check-in" },
    body: {
      en: "An offline-first PWA for gate staff. Tickets for today and the HMAC key are preloaded into IndexedDB, so QR codes are verified on the device with no round trip, and scans queue up until the network comes back.",
      vi: "PWA offline-first cho nhân viên soát vé. Vé trong ngày và khoá HMAC được tải sẵn vào IndexedDB, nên mã QR được xác thực ngay trên thiết bị mà không cần gọi server, còn các lượt quét được xếp hàng chờ đến khi có mạng.",
    },
    bullets: [
      { en: "Checkin.registrationId is unique — two devices scanning the same ticket can't both win", vi: "Checkin.registrationId là unique — hai thiết bị quét cùng một vé không thể cùng thành công" },
      { en: "Batch sync returns per-record synced / duplicate / invalid", vi: "Đồng bộ theo lô, trả kết quả từng bản ghi: synced / duplicate / invalid" },
    ],
    tags: ["PWA", "IndexedDB", "HMAC", "Service Worker"],
  },
  {
    id: "notification",
    icon: "bell",
    kicker: "modules/notification",
    title: { en: "Notification", vi: "Thông báo" },
    body: {
      en: "Domain events are turned into jobs on Upstash QStash (deduplicated, 3 retries); a webhook dispatches each payload through the Strategy pattern — email via Resend and in-app notifications.",
      vi: "Domain event được chuyển thành job trên Upstash QStash (chống trùng, thử lại 3 lần); webhook phân phối từng payload qua Strategy pattern — email qua Resend và thông báo trong ứng dụng.",
    },
    tags: ["Strategy", "Observer", "QStash"],
  },
  {
    id: "workshop",
    icon: "sparkles",
    kicker: "modules/workshop",
    title: { en: "Workshop & AI summary", vi: "Workshop & tóm tắt AI" },
    body: {
      en: "Organizers upload a PDF and get 202 Accepted immediately; a Pipe-and-Filter pipeline (download → extract & clean text → Gemini 2.5 Flash) runs as a queued job with backoff retries, and a failure simply falls back to a manual summary.",
      vi: "Nhà tổ chức tải PDF lên và nhận ngay 202 Accepted; pipeline Pipe-and-Filter (tải file → trích xuất & làm sạch văn bản → Gemini 2.5 Flash) chạy như một job trong hàng đợi với cơ chế thử lại giãn cách, và nếu lỗi thì chỉ cần chuyển sang nhập tóm tắt thủ công.",
    },
    tags: ["Pipe-and-Filter", "Gemini 2.5 Flash", "Cached repository"],
  },
  {
    id: "csv-import",
    icon: "file-spreadsheet",
    kicker: "modules/csv-import",
    title: { en: "CSV import", vi: "Nhập CSV" },
    body: {
      en: "A nightly sync of student records from the legacy SIS export. The Template Method pattern streams the file, validates row by row, upserts in batches of 100, and skips bad rows instead of aborting; a Redis SET NX lock stops two imports from overlapping.",
      vi: "Đồng bộ dữ liệu sinh viên hằng đêm từ file xuất của hệ thống cũ. Template Method pattern đọc file theo luồng, kiểm tra từng dòng, upsert theo lô 100 dòng và bỏ qua dòng lỗi thay vì dừng cả tiến trình; khoá Redis SET NX ngăn hai lượt import chạy chồng nhau.",
    },
    tags: ["Template Method", "Streaming", "Distributed lock"],
  },
];

export const UNIHUB_ADRS: Decision[] = [
  {
    id: "ADR-001",
    title: { en: "Modular Monolith over microservices", vi: "Modular Monolith thay vì microservices" },
    why: {
      en: "A four-person team with one semester: microservices would add service discovery, network partitions, and distributed tracing for no real gain (KISS / YAGNI).",
      vi: "Nhóm bốn người trong một học kỳ: microservices sẽ kéo theo service discovery, phân mảnh mạng và distributed tracing mà không mang lại lợi ích thực tế (KISS / YAGNI).",
    },
    tradeoff: {
      en: "Modules can't scale independently — acceptable at 12k users. Clear module interfaces keep a later split cheap.",
      vi: "Không thể scale từng module độc lập — chấp nhận được ở quy mô 12 nghìn người dùng. Interface rõ ràng giữa các module giúp việc tách sau này không tốn kém.",
    },
  },
  {
    id: "ADR-002",
    title: { en: "PostgreSQL + Redis instead of one database", vi: "PostgreSQL + Redis thay vì một cơ sở dữ liệu" },
    why: {
      en: "ACID transactions for seats and payments in PostgreSQL; atomic, sub-millisecond counters in Redis.",
      vi: "Giao dịch ACID cho ghế và thanh toán trong PostgreSQL; bộ đếm nguyên tử, dưới một mili giây trên Redis.",
    },
    tradeoff: {
      en: "Two stores must stay in sync — Redis is only a counter/cache, PostgreSQL stays the source of truth.",
      vi: "Hai kho dữ liệu phải luôn đồng bộ — Redis chỉ là bộ đếm/cache, PostgreSQL vẫn là nguồn dữ liệu gốc.",
    },
  },
  {
    id: "ADR-003",
    title: { en: "Session-based auth over stateless JWT", vi: "Xác thực bằng session thay vì JWT stateless" },
    why: {
      en: "Sessions can be revoked instantly (logout, ban); a stateless JWT stays valid until it expires.",
      vi: "Session có thể thu hồi ngay lập tức (đăng xuất, khoá tài khoản); JWT stateless vẫn còn hiệu lực cho đến khi hết hạn.",
    },
    tradeoff: {
      en: "Every request looks the session up — softened with a Redis cache.",
      vi: "Mỗi request phải tra cứu session — được giảm tải bằng cache Redis.",
    },
  },
  {
    id: "ADR-004",
    title: { en: "Optimistic over pessimistic locking", vi: "Optimistic locking thay vì pessimistic locking" },
    why: {
      en: "SELECT … FOR UPDATE would serialize every registration; a version check avoids deadlocks and fails fast on conflict.",
      vi: "SELECT … FOR UPDATE sẽ tuần tự hoá mọi lượt đăng ký; kiểm tra version giúp tránh deadlock và thất bại nhanh khi có xung đột.",
    },
    tradeoff: {
      en: "The client must retry on conflict — rare with ~60 seats per workshop.",
      vi: "Client phải thử lại khi có xung đột — hiếm khi xảy ra với khoảng 60 chỗ mỗi workshop.",
    },
  },
  {
    id: "ADR-005",
    title: { en: "QStash over BullMQ or Kafka", vi: "QStash thay vì BullMQ hay Kafka" },
    why: {
      en: "The app runs on Vercel serverless: BullMQ needs a persistent Redis connection, while QStash pushes jobs to our own API routes over HTTP with built-in retries and deduplication.",
      vi: "Ứng dụng chạy trên Vercel serverless: BullMQ cần kết nối Redis liên tục, còn QStash đẩy job về chính API route của hệ thống qua HTTP, có sẵn retry và chống trùng.",
    },
    tradeoff: {
      en: "~100–500 ms more latency than an in-memory queue — fine for email and AI jobs.",
      vi: "Độ trễ cao hơn hàng đợi in-memory khoảng 100–500 ms — chấp nhận được với email và job AI.",
    },
  },
];

export const UNIHUB_RATE_LIMITS = [
  { endpoint: "POST /api/registrations", algorithm: "Token Bucket", limit: { en: "2 tokens/s, burst 10", vi: "2 token/giây, burst 10" }, key: "ip:userId" },
  { endpoint: "GET /api/workshops", algorithm: "Fixed Window", limit: { en: "30 req / 10 s", vi: "30 request / 10 giây" }, key: "ip" },
  { endpoint: "POST /api/auth/login/email", algorithm: "Sliding Window", limit: { en: "5 req / 15 min", vi: "5 request / 15 phút" }, key: "ip" },
] as const;

export const CIRCUIT_BREAKER = {
  failureThreshold: 5,
  failureWindowSeconds: 60,
  openTimeoutSeconds: 30,
} as const;

/** scripts/load-test.ts: 100 concurrent register() calls, capacity 60. */
export const SEAT_RACE = { requests: 100, capacity: 60 } as const;

export const UNIHUB_TESTS = [
  { file: "app/api/checkins/__tests__/routes.test.ts", cases: 17 },
  { file: "lib/__tests__/idb.test.ts", cases: 15 },
  { file: "modules/checkin/application/__tests__/CheckinService.test.ts", cases: 12 },
  { file: "lib/__tests__/hmac.test.ts", cases: 9 },
  { file: "modules/registration/domain/__tests__/SeatManager.test.ts", cases: 8 },
  { file: "modules/checkin/domain/__tests__/ScanQRCommand.test.ts", cases: 7 },
  { file: "modules/checkin/domain/__tests__/QRVerifier.test.ts", cases: 6 },
] as const;

export const CHECKIN_FLOW: FlowStep[] = [
  {
    id: "preload",
    icon: "download",
    tech: "GET /api/checkins/preload",
    title: { en: "Preload today's tickets", vi: "Tải trước vé trong ngày" },
    description: {
      en: "When staff open /scan, today's tickets and the HMAC key are stored in IndexedDB — they survive a reload or a closed browser.",
      vi: "Khi nhân viên mở /scan, vé trong ngày và khoá HMAC được lưu vào IndexedDB — vẫn còn nguyên khi tải lại trang hay đóng trình duyệt.",
    },
  },
  {
    id: "verify",
    icon: "shield-check",
    tech: "QRVerifier · HMAC",
    title: { en: "Verify the QR on the device", vi: "Xác thực mã QR ngay trên thiết bị" },
    description: {
      en: "The camera reads the QR and its HMAC signature is checked locally — a forged ticket is rejected without touching the network.",
      vi: "Camera đọc mã QR và chữ ký HMAC được kiểm tra ngay trên máy — vé giả bị từ chối mà không cần đến mạng.",
    },
  },
  {
    id: "online-post",
    icon: "send",
    tech: "POST /api/checkins",
    variants: ["online"],
    title: { en: "Record the check-in", vi: "Ghi nhận check-in" },
    description: {
      en: "CheckinService writes the record; the unique registrationId turns a second scan into a clear “already checked in”.",
      vi: "CheckinService ghi nhận bản ghi; ràng buộc unique trên registrationId biến lượt quét thứ hai thành thông báo rõ ràng “đã check-in”.",
    },
  },
  {
    id: "offline-queue",
    icon: "database",
    tech: "IndexedDB · PENDING_SYNC",
    variants: ["offline"],
    title: { en: "Queue it locally", vi: "Xếp hàng trên thiết bị" },
    description: {
      en: "No network? The scan is saved with its timestamp and device id as PENDING_SYNC — the queue isn't lost even if the app is closed.",
      vi: "Mất mạng? Lượt quét được lưu kèm thời điểm và mã thiết bị với trạng thái PENDING_SYNC — hàng đợi không mất kể cả khi ứng dụng bị đóng.",
    },
  },
  {
    id: "offline-sync",
    icon: "refresh",
    tech: "POST /api/checkins/sync",
    variants: ["offline"],
    title: { en: "Sync the batch when back online", vi: "Đồng bộ theo lô khi có mạng lại" },
    description: {
      en: "The server re-verifies every record and answers per record — synced, duplicate, or invalid — so two offline devices can't double-admit a ticket.",
      vi: "Server xác thực lại từng bản ghi và trả kết quả cho từng bản ghi — synced, duplicate hoặc invalid — nên hai thiết bị offline không thể cùng cho một vé vào cửa.",
    },
  },
];
