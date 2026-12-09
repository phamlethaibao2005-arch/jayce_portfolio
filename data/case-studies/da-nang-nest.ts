import type { FlowStep } from "./types";

// Sourced from the CV (Prisma, PostgreSQL on Neon, Zod, bcrypt, hashed session
// tokens, login and spam rate limiting, server-side search) and the live site
// (tour inquiry form, 138 residences across 7 districts). The repository is
// private, so this case study stays at the level those sources support.

export const WRITE_PATH: FlowStep[] = [
  {
    id: "request",
    icon: "send",
    tech: "Server-side only",
    title: { en: "A write arrives", vi: "Một yêu cầu ghi dữ liệu đến" },
    description: {
      en: "Every write — a tour inquiry from a visitor, or a login and listing edit from the admin — goes through the server; the browser never talks to the database.",
      vi: "Mọi thao tác ghi — yêu cầu xem nhà từ khách, hay đăng nhập và chỉnh sửa căn hộ từ quản trị viên — đều đi qua server; trình duyệt không bao giờ nói chuyện trực tiếp với cơ sở dữ liệu.",
    },
  },
  {
    id: "rate-limit",
    icon: "gauge",
    tech: "Rate limiting",
    title: { en: "Rate-limited first", vi: "Giới hạn tần suất trước tiên" },
    description: {
      en: "Login attempts are throttled against brute force, and the public inquiry form is throttled against spam — before any real work is done.",
      vi: "Số lần đăng nhập bị giới hạn để chống dò mật khẩu, còn form yêu cầu xem nhà công khai bị giới hạn để chống spam — trước khi bất kỳ xử lý thật nào diễn ra.",
    },
  },
  {
    id: "validate",
    icon: "shield-check",
    tech: "Zod",
    title: { en: "Validated at the boundary", vi: "Kiểm tra dữ liệu ngay tại biên" },
    description: {
      en: "Input is parsed with Zod schemas, so malformed or oversized data is rejected with a clear error instead of reaching the database.",
      vi: "Dữ liệu đầu vào được parse bằng Zod schema, nên dữ liệu sai định dạng hoặc quá lớn bị từ chối kèm lỗi rõ ràng thay vì lọt xuống cơ sở dữ liệu.",
    },
  },
  {
    id: "auth",
    icon: "lock",
    tech: "bcrypt · hashed session tokens",
    title: { en: "Authenticated safely", vi: "Xác thực an toàn" },
    description: {
      en: "Passwords are checked with bcrypt; a session is a random token whose hash — not the token itself — is what the database stores.",
      vi: "Mật khẩu được kiểm tra bằng bcrypt; session là một token ngẫu nhiên, và thứ được lưu trong cơ sở dữ liệu là giá trị băm của nó — không phải bản thân token.",
    },
  },
  {
    id: "persist",
    icon: "database",
    tech: "Prisma · PostgreSQL (Neon)",
    title: { en: "Persisted with a typed model", vi: "Lưu trữ với mô hình dữ liệu có kiểu" },
    description: {
      en: "Prisma maps the PostgreSQL data model to TypeScript types end to end, and listing search runs on the server against the database.",
      vi: "Prisma ánh xạ mô hình dữ liệu PostgreSQL sang kiểu TypeScript xuyên suốt, và chức năng tìm kiếm căn hộ chạy phía server trên cơ sở dữ liệu.",
    },
  },
];
