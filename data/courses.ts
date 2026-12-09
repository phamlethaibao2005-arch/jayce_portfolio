import type { Localized } from "./types";

export type Course = {
  id: string;
  title: Localized;
  /** What the course covers, in one line. */
  focus: Localized;
  /** Where the course shows up in real work: project id + what was applied. */
  appliedIn: { projectId: string; what: Localized }[];
};

// Coursework at VNU-HCM University of Science (Software Engineering track),
// as listed on the CV, each tied to concrete work in the portfolio.
export const COURSES: Course[] = [
  {
    id: "system-design",
    title: { en: "System Design", vi: "Thiết kế hệ thống" },
    focus: {
      en: "Capacity, consistency, caching, queues, and failure modes.",
      vi: "Năng lực chịu tải, tính nhất quán, cache, hàng đợi và các kịch bản lỗi.",
    },
    appliedIn: [
      {
        projectId: "ticketrush",
        what: {
          en: "Three-layer oversell defense, an outbox, and a load lab with injected faults",
          vi: "Ba lớp chống bán vượt ghế, outbox và phòng thí nghiệm tải có gây sự cố chủ động",
        },
      },
      {
        projectId: "unihub-workshop",
        what: {
          en: "Rate limiting, a circuit breaker, and idempotent payments for a 12,000-student rush",
          vi: "Rate limiting, circuit breaker và thanh toán idempotent cho đợt cao điểm 12.000 sinh viên",
        },
      },
    ],
  },
  {
    id: "software-architecture",
    title: { en: "Software Architecture", vi: "Kiến trúc phần mềm" },
    focus: {
      en: "Architectural styles, quality attributes, and recording decisions.",
      vi: "Các phong cách kiến trúc, thuộc tính chất lượng và ghi lại quyết định thiết kế.",
    },
    appliedIn: [
      {
        projectId: "unihub-workshop",
        what: {
          en: "Modular Monolith with Clean Architecture and five ADRs",
          vi: "Modular Monolith theo Clean Architecture cùng năm ADR",
        },
      },
      {
        projectId: "ticketrush",
        what: {
          en: "Architecture tests in CI that keep layer boundaries honest",
          vi: "Architecture test trong CI giữ đúng ranh giới giữa các tầng",
        },
      },
    ],
  },
  {
    id: "software-testing",
    title: { en: "Software Testing & QA", vi: "Kiểm thử & Đảm bảo chất lượng phần mềm" },
    focus: {
      en: "Test design, automation, and performance testing.",
      vi: "Thiết kế test case, kiểm thử tự động và kiểm thử hiệu năng.",
    },
    appliedIn: [
      {
        projectId: "ticketrush",
        what: {
          en: "1,200+ unit, integration (Testcontainers), and architecture tests; k6 load scenarios",
          vi: "Hơn 1.200 bài test unit, integration (Testcontainers) và kiến trúc; các kịch bản tải bằng k6",
        },
      },
      {
        projectId: "unihub-workshop",
        what: {
          en: "74 Vitest cases plus a concurrency script that asserts zero oversell",
          vi: "74 test case Vitest cùng script kiểm thử đồng thời khẳng định không bán vượt ghế",
        },
      },
    ],
  },
  {
    id: "databases",
    title: { en: "Databases", vi: "Cơ sở dữ liệu" },
    focus: {
      en: "Data modelling, transactions, constraints, and locking.",
      vi: "Mô hình hoá dữ liệu, giao dịch, ràng buộc và cơ chế khoá.",
    },
    appliedIn: [
      {
        projectId: "ticketrush",
        what: {
          en: "Conditional updates and a unique index as the last line of defense",
          vi: "Cập nhật có điều kiện và unique index làm chốt chặn cuối cùng",
        },
      },
      {
        projectId: "unihub-workshop",
        what: {
          en: "Optimistic locking and unique constraints against duplicates",
          vi: "Optimistic locking và ràng buộc unique chống dữ liệu trùng",
        },
      },
      {
        projectId: "da-nang-nest",
        what: {
          en: "A PostgreSQL data model with server-side search",
          vi: "Mô hình dữ liệu PostgreSQL cùng tìm kiếm phía server",
        },
      },
    ],
  },
  {
    id: "dsa",
    title: { en: "Data Structures & Algorithms", vi: "Cấu trúc dữ liệu & Giải thuật" },
    focus: {
      en: "Complexity, core data structures, and algorithmic thinking.",
      vi: "Độ phức tạp, các cấu trúc dữ liệu cốt lõi và tư duy thuật toán.",
    },
    appliedIn: [
      {
        projectId: "unihub-workshop",
        what: {
          en: "Token Bucket, Sliding and Fixed Window rate limiters chosen per endpoint",
          vi: "Chọn Token Bucket, Sliding Window hay Fixed Window cho từng endpoint",
        },
      },
    ],
  },
  {
    id: "oop",
    title: { en: "Object-Oriented Programming", vi: "Lập trình hướng đối tượng" },
    focus: {
      en: "Encapsulation, interfaces, and design patterns.",
      vi: "Đóng gói, interface và các mẫu thiết kế.",
    },
    appliedIn: [
      {
        projectId: "unihub-workshop",
        what: {
          en: "Strategy, Template Method, Decorator, Observer, and dependency injection",
          vi: "Strategy, Template Method, Decorator, Observer và dependency injection",
        },
      },
      {
        projectId: "ticketrush",
        what: {
          en: "A C#/.NET domain model with EF Core",
          vi: "Mô hình domain bằng C#/.NET cùng EF Core",
        },
      },
    ],
  },
];

export function coursesForProject(projectId: string) {
  return COURSES.flatMap((course) =>
    course.appliedIn
      .filter((usage) => usage.projectId === projectId)
      .map((usage) => ({ course, what: usage.what }))
  );
}
