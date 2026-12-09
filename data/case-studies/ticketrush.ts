import type { Localized } from "../types";

// Every number here is copied from TicketRush's load-lab report
// (public/images/projects/metric_1..3.png) — run 22 Nov 2026, commit 200f338.
// Nothing is rounded or simulated, except where `approx` is set: the soak's
// checkout p99 is cut off in the screenshot and is taken from the report's
// own prose ("they were 51 and 35 ms").

export const LAB_RUN = {
  date: "2026-11-22 19:47",
  commit: "200f338",
  machine: [
    { label: { en: "CPU", vi: "CPU" }, value: "Intel Core i5-11400H @ 2.70 GHz · 12 threads" },
    { label: { en: "RAM", vi: "RAM" }, value: "15.8 GiB" },
    { label: { en: "Docker", vi: "Docker" }, value: "12 CPU · 7.6 GiB · 29.6.1" },
    { label: { en: "OS", vi: "Hệ điều hành" }, value: "Windows 10.0.26200" },
    { label: { en: "Load generator", vi: "Công cụ tạo tải" }, value: "k6 v2.2.0" },
  ],
} as const;

export type Percentiles = { p50: number; p95: number; p99: number; approx?: boolean };

export type LatencySeries = {
  id: string;
  scenario: string;
  name: Localized;
  latency: Percentiles;
  /** p99 budget in ms, when the spec sets one for this series. */
  budgetP99?: number;
};

export type Scenario = {
  id: string;
  number: string;
  name: string;
  description: Localized;
  scale: string;
  rps?: number;
  errors?: string;
  budget: Localized;
  passed: boolean;
  checks: { when: "immediately" | "settled"; redisChecked: boolean }[];
};

export const SCENARIOS: Scenario[] = [
  {
    id: "spike",
    number: "01",
    name: "Sale-open spike",
    description: {
      en: "Buyers join during the pre-queue, then poll as the server says.",
      vi: "Người mua vào hàng chờ trước giờ mở bán, rồi hỏi lại trạng thái theo nhịp server quy định.",
    },
    scale: "2,000 VU · 2,000 iterations · 668 s",
    rps: 292.4,
    errors: "0 / 0",
    budget: {
      en: "Queue status p99 < 50 ms, no error other than 429",
      vi: "Queue status p99 < 50 ms, không lỗi nào ngoài 429",
    },
    passed: true,
    checks: [{ when: "settled", redisChecked: true }],
  },
  {
    id: "buy",
    number: "02",
    name: "Buy flow",
    description: {
      en: "Admitted buyers: hold (30% on the same hot seats) → order → mock pay, double clicks included.",
      vi: "Người mua đã được vào: giữ ghế (30% tranh cùng nhóm ghế “hot”) → đặt đơn → thanh toán giả lập, có cả bấm đúp.",
    },
    scale: "100 VU · 2,000 iterations · 506 s",
    rps: 78.8,
    errors: "0 / 0",
    budget: {
      en: "Hold p99 < 150 ms, checkout p99 < 300 ms",
      vi: "Hold p99 < 150 ms, checkout p99 < 300 ms",
    },
    passed: false,
    checks: [
      { when: "immediately", redisChecked: false },
      { when: "settled", redisChecked: true },
    ],
  },
  {
    id: "webhook",
    number: "03",
    name: "Webhook storm",
    description: {
      en: "Every payment webhook 3× in parallel, then 3× again after a random 0–5 min delay.",
      vi: "Mỗi webhook thanh toán được gửi 3 lần song song, rồi thêm 3 lần nữa sau 0–5 phút ngẫu nhiên.",
    },
    scale: "100 VU · 300 iterations · 638 s",
    rps: 7.1,
    errors: "0 / 0",
    budget: { en: "Tickets issued once per order", vi: "Mỗi đơn chỉ phát hành vé một lần" },
    passed: true,
    checks: [
      { when: "immediately", redisChecked: false },
      { when: "settled", redisChecked: true },
    ],
  },
  {
    id: "soak",
    number: "04",
    name: "Soak",
    description: {
      en: "Moderate constant load; half the holds are left to expire.",
      vi: "Tải vừa phải, liên tục; một nửa số lượt giữ ghế được để tự hết hạn.",
    },
    scale: "246 VU · 3,298 iterations · 1,830 s",
    rps: 63.1,
    errors: "0 / 0",
    budget: {
      en: "Memory and GC stable, no growth in Redis hold keys",
      vi: "Bộ nhớ và GC ổn định, số khoá giữ chỗ trong Redis không tăng dần",
    },
    passed: true,
    checks: [{ when: "settled", redisChecked: true }],
  },
  {
    id: "chaos",
    number: "05",
    name: "Chaos",
    description: {
      en: "Faults injected mid-run: the leader worker killed, Redis restarted, Postgres paused.",
      vi: "Chủ động gây sự cố giữa lúc chạy: tắt worker leader, khởi động lại Redis, tạm dừng Postgres.",
    },
    scale: "—",
    budget: { en: "Every invariant holds after recovery", vi: "Mọi ràng buộc dữ liệu đều đúng sau khi phục hồi" },
    passed: true,
    checks: [
      { when: "immediately", redisChecked: false },
      { when: "settled", redisChecked: true },
    ],
  },
];

export const LATENCY: LatencySeries[] = [
  {
    id: "spike-queue",
    scenario: "01",
    name: { en: "Queue status", vi: "Queue status" },
    latency: { p50: 3.2, p95: 5.3, p99: 9.6 },
    budgetP99: 50,
  },
  {
    id: "buy-hold",
    scenario: "02",
    name: { en: "Hold", vi: "Giữ ghế" },
    latency: { p50: 19.1, p95: 318.3, p99: 619.9 },
    budgetP99: 150,
  },
  {
    id: "buy-checkout",
    scenario: "02",
    name: { en: "Checkout", vi: "Thanh toán" },
    latency: { p50: 14.1, p95: 203.2, p99: 922.8 },
    budgetP99: 300,
  },
  {
    id: "webhook-all",
    scenario: "03",
    name: { en: "All requests", vi: "Mọi request" },
    latency: { p50: 10.6, p95: 257.8, p99: 424.9 },
  },
  {
    id: "soak-hold",
    scenario: "04",
    name: { en: "Hold", vi: "Giữ ghế" },
    latency: { p50: 9.6, p95: 15.3, p99: 50.6 },
  },
  {
    id: "soak-checkout",
    scenario: "04",
    name: { en: "Checkout", vi: "Thanh toán" },
    latency: { p50: 8.2, p95: 16.7, p99: 35, approx: true },
  },
];

export type TraceSpan = {
  service: "api" | "worker";
  name: string;
  /** Offset from the first span, ms. */
  start: number;
  duration: number;
};

/** One real purchase trace from Grafana Tempo: 119 spans across api + worker. */
export const TRACE: TraceSpan[] = [
  { service: "api", name: "POST /api/v1/events/{eventId}/holds", start: 0, duration: 8.5 },
  { service: "api", name: "POST /api/v1/orders", start: 9.4, duration: 12.1 },
  { service: "api", name: "POST /api/v1/orders/{id}/pay", start: 22.7, duration: 7.3 },
  { service: "worker", name: "mock-gateway deliver", start: 871.6, duration: 8.6 },
  { service: "api", name: "POST /api/v1/webhooks/payments/{provider}", start: 871.9, duration: 7.9 },
  { service: "worker", name: "outbox OrderPaid", start: 1100.1, duration: 13.7 },
  { service: "worker", name: "email send order-paid", start: 1451.4, duration: 1.5 },
];
export const TRACE_TOTAL_SPANS = 119;

export const CHAOS_EVENTS = [
  { at: 47, label: { en: "Killed the worker holding leadership", vi: "Tắt cưỡng bức worker đang làm leader" } },
  { at: 101, label: { en: "Restarted Redis", vi: "Khởi động lại Redis" } },
  { at: 160, label: { en: "Paused Postgres for 10 s", vi: "Tạm dừng Postgres trong 10 giây" } },
  { at: 171, label: { en: "Postgres back", vi: "Postgres hoạt động trở lại" } },
] as const;

export const SOAK = [
  { label: { en: "API memory slope", vi: "Độ dốc bộ nhớ API" }, value: "−6.6 MiB / 10 min" },
  { label: { en: "Worker memory slope", vi: "Độ dốc bộ nhớ worker" }, value: "8 MiB / 10 min" },
  { label: { en: "API GC heap slope", vi: "Độ dốc GC heap của API" }, value: "−7.9 MiB / 10 min" },
  { label: { en: "Redis hold keys", vi: "Khoá giữ chỗ Redis" }, value: { en: "peak 90, final 0", vi: "cao nhất 90, cuối cùng 0" } },
] as const;

export const DEFENSE_LAYERS = [
  {
    id: "redis",
    tech: "Redis · Lua",
    title: { en: "Atomic seat hold", vi: "Giữ ghế nguyên tử" },
    description: {
      en: "A Lua script checks and claims a seat in one atomic step, so two buyers clicking the same seat in the same millisecond can't both win. It absorbs the rush before it reaches the database.",
      vi: "Một Lua script kiểm tra và giữ ghế trong cùng một bước nguyên tử, nên hai người bấm cùng một ghế trong cùng một mili giây không thể cùng thắng. Lớp này hấp thụ lượng truy cập dồn dập trước khi chạm tới cơ sở dữ liệu.",
    },
  },
  {
    id: "postgres",
    tech: "PostgreSQL",
    title: { en: "Conditional update", vi: "Cập nhật có điều kiện" },
    description: {
      en: "The write to PostgreSQL only succeeds if the seat is still in the state the buyer saw. If Redis ever lost data or let a race through, this update simply affects zero rows.",
      vi: "Lệnh ghi vào PostgreSQL chỉ thành công khi ghế vẫn ở đúng trạng thái người mua đã thấy. Nếu Redis lỡ mất dữ liệu hoặc để lọt một tranh chấp, lệnh cập nhật này đơn giản là không tác động dòng nào.",
    },
  },
  {
    id: "index",
    tech: "Unique index",
    title: { en: "The last line of defense", vi: "Chốt chặn cuối cùng" },
    description: {
      en: "A unique index makes a second ticket for the same seat physically impossible to store — even if every line of application code above it had a bug.",
      vi: "Unique index khiến việc lưu vé thứ hai cho cùng một ghế là bất khả thi về mặt dữ liệu — kể cả khi mọi dòng code ứng dụng phía trên đều có lỗi.",
    },
  },
] as const;

export const INCIDENTS = [
  {
    title: {
      en: "An unreachable web host stalled the whole outbox",
      vi: "Một web host không phản hồi làm nghẽn toàn bộ outbox",
    },
    what: {
      en: "In the first webhook-storm run, 59 outbox messages were still waiting a minute after the load, and Redis hadn't counted a single seat as sold. A page-revalidation call went to a web host that never answered; its HTTP client kept retrying within a 30 s budget, and because the outbox processes messages one after another, inventory commits, emails, and refunds all queued behind it.",
      vi: "Ở lần chạy webhook storm đầu tiên, 59 message trong outbox vẫn còn chờ sau khi tải kết thúc một phút, và Redis chưa ghi nhận ghế nào đã bán. Nguyên nhân: lệnh revalidate trang gọi tới một web host không phản hồi; HTTP client liên tục thử lại trong ngân sách 30 giây, mà outbox xử lý message tuần tự nên việc chốt tồn kho, gửi email và hoàn tiền đều bị kẹt phía sau.",
    },
    fix: {
      en: "The revalidation call now gets one 3 s attempt with no client-side retries — the outbox already retries failed messages with its own backoff. Pinned by an integration test against a host that accepts connections and never answers; an outbox-lag gauge with a Grafana alert (> 30 s) now makes this visible during a sale.",
      vi: "Lệnh revalidate giờ chỉ được thử một lần trong 3 giây, không retry phía client — vì outbox vốn đã tự thử lại message lỗi với backoff riêng. Một bài integration test với host “nhận kết nối nhưng không bao giờ trả lời” giữ cho lỗi này không tái diễn; chỉ số độ trễ outbox kèm cảnh báo Grafana (> 30 giây) giúp phát hiện ngay trong lúc mở bán.",
    },
  },
  {
    title: {
      en: "Postgres ran out of connections at 100 buyers",
      vi: "Postgres cạn kết nối khi có 100 người mua",
    },
    what: {
      en: "The first sale run at 100 concurrent buyers answered 6 logins with a 500 (53300: too many clients): two .NET connection pools of up to 100 each, against Postgres' default limit of 100. The invariants still held.",
      vi: "Lần chạy mở bán đầu tiên với 100 người mua đồng thời trả về lỗi 500 cho 6 lượt đăng nhập (53300: too many clients): hai connection pool của .NET, mỗi pool tối đa 100, trong khi Postgres mặc định chỉ cho phép 100 kết nối. Các ràng buộc dữ liệu vẫn được giữ đúng.",
    },
    fix: {
      en: "The load-test stack runs Postgres with max_connections = 300, and production follows the same sizing rule: pool size × services must stay under max_connections.",
      vi: "Môi trường kiểm thử tải chạy Postgres với max_connections = 300, và production tuân theo cùng một quy tắc: kích thước pool × số service phải luôn nhỏ hơn max_connections.",
    },
  },
  {
    title: {
      en: "Latency budgets missed on the laptop",
      vi: "Không đạt ngân sách độ trễ trên laptop",
    },
    what: {
      en: "With 100 concurrent buyers in the buy flow, hold p99 was about 620 ms and checkout p99 about 920 ms, against budgets of 150 and 300 ms; at the soak's steady 2 buyers per second they were 51 and 35 ms. The stack, Postgres, Redis, the observability stack, and k6 all share one laptop's CPU.",
      vi: "Với 100 người mua đồng thời trong luồng mua vé, p99 của giữ ghế khoảng 620 ms và của thanh toán khoảng 920 ms, so với ngân sách 150 và 300 ms; ở tải ổn định 2 người mua/giây của bài soak, hai con số này chỉ còn 51 và 35 ms. Toàn bộ hệ thống, Postgres, Redis, bộ công cụ quan sát và k6 đều dùng chung CPU của một chiếc laptop.",
    },
    fix: {
      en: "Not fixed, and not hidden: the budgets are the spec's for a dedicated machine and are reported as missed. Correctness never depended on it — every invariant held in every scenario.",
      vi: "Chưa khắc phục, và cũng không che giấu: ngân sách trong spec dành cho máy chuyên dụng nên được báo cáo đúng là “không đạt”. Tính đúng đắn không phụ thuộc vào điều này — mọi ràng buộc dữ liệu đều đúng ở mọi kịch bản.",
    },
  },
] as const;
