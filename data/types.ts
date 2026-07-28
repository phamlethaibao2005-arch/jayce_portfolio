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
  | "html"
  | "css"
  | "tailwindcss"
  | "javascript"
  | "typescript"
  | "react"
  | "nextjs"
  | "nodejs"
  | "php"
  | "rest-api"
  | "react-native"
  | "mysql"
  | "postgresql"
  | "mongodb"
  | "firebase"
  | "git"
  | "docker"
  | "postman"
  | "vite"
  | "nginx"
  | "vscode";

export type SkillLevel = "proficient" | "familiar";

export type Skill = {
  id: TechId;
  label: string;
  icon: IconType;
  level: SkillLevel;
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
