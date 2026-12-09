import {
  SiJavascript,
  SiTypescript,
  SiCplusplus,
  SiPython,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiVite,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiRedis,
  SiFirebase,
  SiSupabase,
  SiGooglegemini,
  SiAnthropic,
  SiGit,
  SiDocker,
  SiPostman,
  SiVercel,
  SiDotnet,
  SiPrisma,
  SiGithubactions,
  SiOpentelemetry,
  SiK6,
} from "react-icons/si";
import { TbBrandCSharp } from "react-icons/tb";
import { Code2 } from "lucide-react";
import type { SkillCategory, TechId, Skill } from "./types";

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "languages",
    title: { en: "Languages", vi: "Ngôn ngữ" },
    skills: [
      // react-icons/si has no C# mark in this version — Tabler's stands in.
      { id: "csharp", label: "C#", icon: TbBrandCSharp, level: "proficient", color: "#9B4F96" },
      { id: "javascript", label: "JavaScript", icon: SiJavascript, level: "proficient", color: "#E3A324" },
      { id: "typescript", label: "TypeScript", icon: SiTypescript, level: "proficient", color: "#3178C6" },
      { id: "cpp", label: "C++", icon: SiCplusplus, level: "familiar", color: "#00599C" },
      { id: "python", label: "Python", icon: SiPython, level: "familiar", color: "#3776AB" },
      // No brand mark for SQL itself — Code2 stands in.
      { id: "sql", label: "SQL", icon: Code2, level: "proficient", color: "#336791" },
    ],
  },
  {
    id: "frontend",
    title: { en: "Frontend", vi: "Frontend" },
    skills: [
      { id: "react", label: "React", icon: SiReact, level: "proficient", color: "#61DAFB" },
      { id: "nextjs", label: "Next.js", icon: SiNextdotjs, level: "proficient", color: "#6B7280" },
      { id: "tailwindcss", label: "Tailwind CSS", icon: SiTailwindcss, level: "proficient", color: "#06B6D4" },
      { id: "vite", label: "Vite", icon: SiVite, level: "proficient", color: "#646CFF" },
    ],
  },
  {
    id: "backend",
    title: { en: "Backend & APIs", vi: "Backend & API" },
    skills: [
      { id: "dotnet", label: ".NET / ASP.NET Core", icon: SiDotnet, level: "proficient", color: "#512BD4" },
      // react-icons/si has no EF Core mark — Code2 stands in.
      { id: "efcore", label: "EF Core", icon: Code2, level: "proficient", color: "#68217A" },
      { id: "nodejs", label: "Node.js", icon: SiNodedotjs, level: "proficient", color: "#8CC84B" },
      { id: "express", label: "Express", icon: SiExpress, level: "familiar", color: "#6B7280" },
      // react-icons/si has no dedicated "REST API" mark — Code2 stands in.
      { id: "rest-api", label: "REST API", icon: Code2, level: "proficient", color: "#14B8A6" },
    ],
  },
  {
    id: "database",
    title: { en: "Databases", vi: "Cơ sở dữ liệu" },
    skills: [
      { id: "postgresql", label: "PostgreSQL", icon: SiPostgresql, level: "proficient", color: "#4169E1" },
      { id: "mongodb", label: "MongoDB", icon: SiMongodb, level: "familiar", color: "#47A248" },
      { id: "redis", label: "Redis", icon: SiRedis, level: "familiar", color: "#DC382D" },
      { id: "firebase", label: "Firebase", icon: SiFirebase, level: "proficient", color: "#FFCA28" },
      { id: "supabase", label: "Supabase", icon: SiSupabase, level: "familiar", color: "#3ECF8E" },
      { id: "prisma", label: "Prisma", icon: SiPrisma, level: "proficient", color: "#5A67D8" },
    ],
  },
  {
    id: "ai",
    title: { en: "AI & LLM Tools", vi: "AI & Công cụ LLM" },
    skills: [
      { id: "gemini", label: "Google Gemini", icon: SiGooglegemini, level: "proficient", color: "#8B5CF6" },
      { id: "anthropic", label: "Claude", icon: SiAnthropic, level: "familiar", color: "#D97757" },
      // react-icons/si has no OpenAI mark in this version — Code2 stands in.
      { id: "openai-codex", label: "OpenAI Codex", icon: Code2, level: "familiar", color: "#10A37F" },
    ],
  },
  {
    id: "tools",
    title: { en: "Tools & Platforms", vi: "Công cụ & Nền tảng" },
    skills: [
      { id: "git", label: "Git / GitHub", icon: SiGit, level: "proficient", color: "#F05032" },
      // react-icons/si has no VS Code mark in this version — Code2 stands in.
      { id: "vscode", label: "VS Code", icon: Code2, level: "proficient", color: "#007ACC" },
      { id: "postman", label: "Postman", icon: SiPostman, level: "proficient", color: "#FF6C37" },
      { id: "docker", label: "Docker / Compose", icon: SiDocker, level: "proficient", color: "#2496ED" },
      { id: "github-actions", label: "GitHub Actions", icon: SiGithubactions, level: "proficient", color: "#2088FF" },
      { id: "opentelemetry", label: "OpenTelemetry", icon: SiOpentelemetry, level: "familiar", color: "#F5A800" },
      { id: "k6", label: "k6", icon: SiK6, level: "familiar", color: "#7D64FF" },
      { id: "vercel", label: "Vercel", icon: SiVercel, level: "proficient", color: "#6B7280" },
    ],
  },
  {
    id: "concepts",
    title: { en: "Core Concepts", vi: "Kiến thức nền tảng" },
    skills: [
      // No brand marks for these — Code2 stands in as a generic concept icon.
      { id: "oop-dsa", label: "OOP & Data Structures", icon: Code2, level: "proficient", color: "#F59E0B" },
      { id: "auth-typesafe", label: "Auth & Type-Safe Dev", icon: Code2, level: "proficient", color: "#10B981" },
      { id: "concurrency", label: "Concurrency & Idempotency", icon: Code2, level: "proficient", color: "#EF4444" },
      { id: "system-design", label: "System Design & Clean Architecture", icon: Code2, level: "proficient", color: "#6366F1" },
    ],
  },
];

export const SKILLS_BY_ID: Record<TechId, Skill> = Object.fromEntries(
  SKILL_CATEGORIES.flatMap((category) =>
    category.skills.map((skill) => [skill.id, skill] as const)
  )
) as Record<TechId, Skill>;
