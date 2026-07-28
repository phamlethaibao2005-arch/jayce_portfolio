import { Palette, Settings, Smartphone, Share2, Database, Rocket } from "lucide-react";
import type { Service } from "./types";

export const SERVICES: Service[] = [
  {
    id: "frontend",
    icon: Palette,
    title: { en: "Front-End Development", vi: "Phát triển Front-End" },
    description: {
      en: "Building beautiful, responsive, and intuitive user interfaces for a seamless experience.",
      vi: "Xây dựng giao diện người dùng đẹp, responsive và trực quan cho trải nghiệm liền mạch.",
    },
  },
  {
    id: "backend",
    icon: Settings,
    title: { en: "Back-End Development", vi: "Phát triển Back-End" },
    description: {
      en: "Engineering robust, secure server-side logic and databases that power your application.",
      vi: "Xây dựng logic phía server và cơ sở dữ liệu vững chắc, bảo mật để vận hành ứng dụng của bạn.",
    },
  },
  {
    id: "app",
    icon: Smartphone,
    title: { en: "App Development", vi: "Phát triển Ứng dụng" },
    description: {
      en: "Creating custom web and mobile apps that solve real business problems and engage users.",
      vi: "Xây dựng ứng dụng web và di động tuỳ chỉnh, giải quyết bài toán thực tế và thu hút người dùng.",
    },
  },
  {
    id: "api",
    icon: Share2,
    title: { en: "API Development", vi: "Phát triển API" },
    description: {
      en: "Designing fast, secure RESTful APIs that connect services and manage data efficiently.",
      vi: "Thiết kế API RESTful nhanh, bảo mật, kết nối các dịch vụ và quản lý dữ liệu hiệu quả.",
    },
  },
  {
    id: "database",
    icon: Database,
    title: { en: "Database Management", vi: "Quản lý Cơ sở dữ liệu" },
    description: {
      en: "Architecting scalable, secure databases — SQL and NoSQL — to fit your application's needs.",
      vi: "Thiết kế cơ sở dữ liệu SQL và NoSQL có thể mở rộng, bảo mật, phù hợp với nhu cầu ứng dụng.",
    },
  },
  {
    id: "deployment",
    icon: Rocket,
    title: { en: "Deployment & Maintenance", vi: "Triển khai & Bảo trì" },
    description: {
      en: "Deploying applications to the cloud with ongoing maintenance and support to keep them running smoothly.",
      vi: "Triển khai ứng dụng lên cloud, kèm bảo trì và hỗ trợ liên tục để hệ thống vận hành trơn tru.",
    },
  },
];
