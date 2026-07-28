import { profile } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { EXPERIENCE } from "@/data/experience";
import { SERVICES } from "@/data/services";
import type { Locale } from "@/data/types";

export const VALID_PROJECT_IDS = PROJECTS.map((project) => project.id);

// One source of truth (spec 08): the same data/*.ts modules the UI renders
// get serialized into plain text here, so the chatbot can never drift from
// what's actually on the page.
export function buildKnowledgeBase(locale: Locale): string {
  const skillsText = SKILL_CATEGORIES.map((category) => {
    const skills = category.skills
      .map((skill) => `${skill.label} (${skill.level})`)
      .join(", ");
    return `- ${category.title[locale]}: ${skills}`;
  }).join("\n");

  const experienceText = EXPERIENCE.map(
    (item) =>
      `- [${item.kind}] ${item.period} — ${item.title[locale]} at ${item.org[locale]}: ${item.description[locale]}`
  ).join("\n");

  const servicesText = SERVICES.map(
    (service) => `- ${service.title[locale]}: ${service.description[locale]}`
  ).join("\n");

  const projectsText = PROJECTS.map(
    (project) =>
      `- id="${project.id}" ${project.title} (${project.year}): ${project.description[locale]}. Tech: ${project.tech.join(", ")}.${
        project.liveUrl ? ` Live: ${project.liveUrl}.` : ""
      }${project.repoUrl ? ` Repo: ${project.repoUrl}.` : ""}`
  ).join("\n");

  return `
PROFILE
Name: ${profile.name} (goes by "${profile.alias}")
Roles: ${profile.roles[locale].join(", ")}
Location: ${profile.location[locale]}
Education: ${profile.education.degree[locale]}, ${profile.education.school[locale]} (${profile.education.years})
Open to work: ${profile.openToWork ? "yes" : "no"}
Contact: email ${profile.email}, phone ${profile.phone}
Quick facts: ${profile.facts.map((fact) => fact[locale]).join(" | ")}

SKILLS
${skillsText}

EXPERIENCE
${experienceText}

SERVICES OFFERED
${servicesText}

PROJECTS (use the exact "id" value for the show_projects action)
${projectsText}
`.trim();
}
