export const SECTION_IDS = [
  "hero",
  "about",
  "experience",
  "skills",
  "services",
  "projects",
  "contact",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
