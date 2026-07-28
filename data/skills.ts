import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiNodedotjs,
  SiPhp,
  SiGit,
  SiDocker,
  SiPostman,
  SiVite,
  SiNginx,
  SiMysql,
  SiPostgresql,
  SiMongodb,
  SiFirebase,
} from "react-icons/si";
import { Code2 } from "lucide-react";
import type { SkillCategory, TechId, Skill } from "./types";

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "frontend",
    title: { en: "Frontend", vi: "Frontend" },
    skills: [
      { id: "html", label: "HTML", icon: SiHtml5, level: "proficient" },
      { id: "css", label: "CSS", icon: SiCss, level: "proficient" },
      { id: "tailwindcss", label: "Tailwind CSS", icon: SiTailwindcss, level: "proficient" },
      { id: "javascript", label: "JavaScript", icon: SiJavascript, level: "proficient" },
      { id: "typescript", label: "TypeScript", icon: SiTypescript, level: "familiar" },
      { id: "react", label: "React", icon: SiReact, level: "proficient" },
      { id: "nextjs", label: "Next.js", icon: SiNextdotjs, level: "proficient" },
    ],
  },
  {
    id: "backend",
    title: { en: "Backend", vi: "Backend" },
    skills: [
      { id: "nodejs", label: "Node.js", icon: SiNodedotjs, level: "familiar" },
      { id: "php", label: "PHP", icon: SiPhp, level: "familiar" },
      // react-icons/si has no dedicated "REST API" mark — Code2 stands in.
      { id: "rest-api", label: "REST API", icon: Code2, level: "proficient" },
    ],
  },
  {
    id: "mobile",
    title: { en: "Mobile", vi: "Di động" },
    skills: [
      // react-icons/si has no separate "React Native" mark — reuse SiReact.
      { id: "react-native", label: "React Native", icon: SiReact, level: "proficient" },
    ],
  },
  {
    id: "database",
    title: { en: "Database", vi: "Cơ sở dữ liệu" },
    skills: [
      { id: "mysql", label: "MySQL", icon: SiMysql, level: "familiar" },
      { id: "postgresql", label: "PostgreSQL", icon: SiPostgresql, level: "familiar" },
      { id: "mongodb", label: "MongoDB", icon: SiMongodb, level: "familiar" },
      { id: "firebase", label: "Firebase", icon: SiFirebase, level: "proficient" },
    ],
  },
  {
    id: "tools",
    title: { en: "Tools", vi: "Công cụ" },
    skills: [
      { id: "git", label: "Git", icon: SiGit, level: "proficient" },
      { id: "docker", label: "Docker", icon: SiDocker, level: "familiar" },
      { id: "postman", label: "Postman", icon: SiPostman, level: "proficient" },
      { id: "vite", label: "Vite", icon: SiVite, level: "proficient" },
      { id: "nginx", label: "Nginx", icon: SiNginx, level: "familiar" },
      // react-icons/si has no VS Code mark in this version — Code2 stands in.
      { id: "vscode", label: "VS Code", icon: Code2, level: "proficient" },
    ],
  },
];

export const SKILLS_BY_ID: Record<TechId, Skill> = Object.fromEntries(
  SKILL_CATEGORIES.flatMap((category) =>
    category.skills.map((skill) => [skill.id, skill] as const)
  )
) as Record<TechId, Skill>;
