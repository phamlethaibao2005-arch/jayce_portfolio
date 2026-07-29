import type { IconType } from "react-icons";
import type { LucideIcon } from "lucide-react";

export type Locale = "en" | "vi";
export type Localized = Record<Locale, string>;

export type SocialId = "github" | "facebook" | "instagram" | "email";

export type Social = {
  id: SocialId;
  url: string;
};

export type TechId =
  | "javascript"
  | "typescript"
  | "cpp"
  | "python"
  | "tailwindcss"
  | "react"
  | "nextjs"
  | "vite"
  | "nodejs"
  | "express"
  | "rest-api"
  | "postgresql"
  | "mongodb"
  | "redis"
  | "firebase"
  | "supabase"
  | "gemini"
  | "anthropic"
  | "openai-codex"
  | "git"
  | "docker"
  | "postman"
  | "vercel"
  | "vscode"
  | "oop-dsa"
  | "auth-typesafe"
  | "concurrency";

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
  period: string;
  title: Localized;
  org: Localized;
  description: Localized;
  tech?: TechId[];
};

export type Service = {
  id: string;
  icon: LucideIcon;
  title: Localized;
  description: Localized;
};

export type Project = {
  id: string;
  title: string;
  description: Localized;
  image: string;
  /** Optional looping preview clip, shown instead of `image` when present. */
  video?: string;
  tech: TechId[];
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
