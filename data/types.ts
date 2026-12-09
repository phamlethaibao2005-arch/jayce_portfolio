import type { IconType } from "react-icons";
import type { LucideIcon } from "lucide-react";

export type Locale = "en" | "vi";
export type Localized = Record<Locale, string>;

export type SocialId = "github" | "linkedin" | "facebook" | "instagram" | "email";

export type Social = {
  id: SocialId;
  url: string;
};

export type TechId =
  | "csharp"
  | "javascript"
  | "typescript"
  | "cpp"
  | "python"
  | "sql"
  | "tailwindcss"
  | "react"
  | "nextjs"
  | "vite"
  | "dotnet"
  | "efcore"
  | "nodejs"
  | "express"
  | "rest-api"
  | "postgresql"
  | "mongodb"
  | "redis"
  | "firebase"
  | "supabase"
  | "prisma"
  | "gemini"
  | "anthropic"
  | "openai-codex"
  | "git"
  | "docker"
  | "github-actions"
  | "opentelemetry"
  | "k6"
  | "postman"
  | "vercel"
  | "vscode"
  | "oop-dsa"
  | "auth-typesafe"
  | "concurrency"
  | "system-design";

export type SkillLevel = "proficient" | "familiar";

export type Skill = {
  id: TechId;
  label: string;
  icon: IconType;
  level: SkillLevel;
  /** Brand hex color, used to color the icon in the skills marquee. */
  color: string;
};

export type SkillCategory = {
  id: string;
  title: Localized;
  skills: Skill[];
};

export type TimelineItem = {
  id: string;
  kind: "work" | "education";
  period: Localized;
  title: Localized;
  org: Localized;
  description: Localized;
  /** Optional bullet points rendered under the description. */
  highlights?: Localized[];
  tech?: TechId[];
};

export type Service = {
  id: string;
  icon: LucideIcon;
  title: Localized;
  description: Localized;
};

export type ProjectStatus = "live" | "in-progress" | "completed";

/** A headline number on the project page; animated (count-up) on scroll. */
export type ProjectStat = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: Localized;
};

export type ProjectFeature = {
  title: Localized;
  description: Localized;
};

export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption?: Localized;
};

export type Project = {
  id: string;
  title: string;
  /** One-line pitch shown under the title on the project page. */
  tagline: Localized;
  /** Card / chatbot summary. */
  description: Localized;
  /** Longer intro paragraph on the project page. */
  overview: Localized;
  period: Localized;
  role: Localized;
  status: ProjectStatus;
  image: string;
  /** Optional looping preview clip, shown instead of `image` when present. */
  video?: string;
  tech: TechId[];
  /** Stack items with no entry in SKILLS (rendered as plain chips). */
  stackExtras?: string[];
  stats?: ProjectStat[];
  features: ProjectFeature[];
  gallery?: ProjectImage[];
  /** Renders a project-specific deep-dive section on the project page. */
  caseStudy?: "ticketrush" | "unihub" | "ai-interview" | "da-nang-nest";
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
  year: number;
};

export type Profile = {
  name: string;
  alias: string;
  displayName: string;
  roles: Record<Locale, string[]>;
  /** Short professional summary; fed to the chatbot knowledge base. */
  summary: Localized;
  email: string;
  phone: string;
  location: Localized;
  locationMapUrl: string;
  education: {
    school: Localized;
    degree: Localized;
    years: string;
  };
  socials: Social[];
  cvPath: string;
  openToWork: boolean;
  facts: Localized[];
  funFacts: Localized[];
};
