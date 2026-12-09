import { profile } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { EXPERIENCE } from "@/data/experience";
import { SERVICES } from "@/data/services";
import { INCIDENTS, LAB_RUN, LATENCY, SCENARIOS } from "@/data/case-studies/ticketrush";
import {
  CHECKIN_FLOW,
  CIRCUIT_BREAKER,
  SEAT_RACE,
  UNIHUB_ADRS,
  UNIHUB_MODULES,
  UNIHUB_RATE_LIMITS,
  UNIHUB_TARGETS,
  UNIHUB_TESTS,
} from "@/data/case-studies/unihub";
import { INTERVIEW_FLOW, INTERVIEW_SAFEGUARDS, SCORE_CATEGORIES } from "@/data/case-studies/ai-interview";
import { WRITE_PATH } from "@/data/case-studies/da-nang-nest";
import { COURSES } from "@/data/courses";
import type { Locale, Localized } from "@/data/types";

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

  const highlightsText = (highlights?: Localized[]) =>
    highlights?.map((highlight) => `\n    • ${highlight[locale]}`).join("") ?? "";

  const experienceText = EXPERIENCE.map(
    (item) =>
      `- [${item.kind}] ${item.period[locale]} — ${item.title[locale]} at ${item.org[locale]}: ${item.description[locale]}${
        item.tech?.length ? ` Tech: ${item.tech.join(", ")}.` : ""
      }${highlightsText(item.highlights)}`
  ).join("\n");

  const servicesText = SERVICES.map(
    (service) => `- ${service.title[locale]}: ${service.description[locale]}`
  ).join("\n");

  const projectsText = PROJECTS.map((project) => {
    const stack = [...project.tech, ...(project.stackExtras ?? [])].join(", ");
    const stats = project.stats
      ?.map((stat) => `${stat.prefix ?? ""}${stat.value}${stat.suffix ?? ""} ${stat.label[locale]}`)
      .join("; ");
    const features = project.features
      .map((feature) => `\n    • ${feature.title[locale]}: ${feature.description[locale]}`)
      .join("");
    return `- id="${project.id}" ${project.title} (${project.period[locale]}) — role: ${project.role[locale]}; status: ${project.status}. ${project.description[locale]} Stack: ${stack}.${
      stats ? ` Key numbers: ${stats}.` : ""
    } Detail page: /${locale}/projects/${project.id}.${project.liveUrl ? ` Live: ${project.liveUrl}.` : ""}${
      project.repoUrl ? ` Repo: ${project.repoUrl}.` : ""
    }${features}`;
  }).join("\n");

  const labText = [
    `Run ${LAB_RUN.date}, commit ${LAB_RUN.commit}, on one laptop (${LAB_RUN.machine[0].value}) with k6.`,
    ...SCENARIOS.map(
      (scenario) =>
        `- ${scenario.number} ${scenario.name}: ${scenario.description[locale]} Scale: ${scenario.scale}.${
          scenario.rps ? ` ${scenario.rps} RPS.` : ""
        } Budget: ${scenario.budget[locale]} → ${scenario.passed ? "met" : "missed"}. All invariants held.`
    ),
    ...LATENCY.map(
      (series) =>
        `- Latency ${series.scenario} ${series.name.en}: p50 ${series.latency.p50} ms, p95 ${series.latency.p95} ms, p99 ${
          series.latency.approx ? "≈" : ""
        }${series.latency.p99} ms${series.budgetP99 ? ` (p99 budget ${series.budgetP99} ms)` : ""}.`
    ),
    ...INCIDENTS.map((incident) => `- Incident "${incident.title[locale]}": ${incident.fix[locale]}`),
  ].join("\n");

  const unihubText = [
    "Team project (4 members, one semester). Design targets from the proposal (not production measurements): " +
      UNIHUB_TARGETS.map((target) => `${target.value} ${target.label[locale]}`).join("; ") + ".",
    ...UNIHUB_MODULES.map((module) => `- Module ${module.title[locale]}: ${module.body[locale]}`),
    ...UNIHUB_ADRS.map((adr) => `- ${adr.id} ${adr.title[locale]}: ${adr.why[locale]} Trade-off: ${adr.tradeoff[locale]}`),
    `- Rate limits: ${UNIHUB_RATE_LIMITS.map((row) => `${row.endpoint} ${row.algorithm} (${row.limit[locale]})`).join("; ")}. Over the limit → 429 + Retry-After.`,
    `- VNPAY circuit breaker: opens after ${CIRCUIT_BREAKER.failureThreshold} failures within ${CIRCUIT_BREAKER.failureWindowSeconds} s, half-opens after ${CIRCUIT_BREAKER.openTimeoutSeconds} s; state kept in Redis.`,
    `- Offline check-in: ${CHECKIN_FLOW.map((step) => step.title[locale]).join(" → ")}.`,
    `- Tests: ${UNIHUB_TESTS.reduce((sum, file) => sum + file.cases, 0)} Vitest cases across ${UNIHUB_TESTS.length} files, plus a load-test script firing ${SEAT_RACE.requests} concurrent registrations at ${SEAT_RACE.capacity} seats and asserting exactly ${SEAT_RACE.capacity} confirmed.`,
  ].join("\n");

  const interviewText = [
    `Flow: ${INTERVIEW_FLOW.map((step) => `${step.title[locale]} (${step.tech})`).join(" → ")}.`,
    `Scoring categories: ${SCORE_CATEGORIES.map((category) => category.label[locale]).join(", ")}.`,
    ...INTERVIEW_SAFEGUARDS.map((item) => `- ${item.title[locale]}: ${item.body[locale]}`),
    "OpenAI is used only as GPT-4 inside the VAPI voice assistant; Gemini 2.5 Flash writes the questions and scores the transcript.",
  ].join("\n");

  const daNangText = [
    `Write path: ${WRITE_PATH.map((step) => `${step.title[locale]} — ${step.description[locale]}`).join(" | ")}`,
    "The repository is private client work, and the public site is English-only.",
  ].join("\n");

  const coursesText = COURSES.map(
    (course) =>
      `- ${course.title[locale]} (${course.focus[locale]}) Applied in: ${course.appliedIn
        .map((usage) => `${usage.projectId} — ${usage.what[locale]}`)
        .join("; ")}`
  ).join("\n");

  return `
PROFILE
Name: ${profile.name} (goes by "${profile.alias}")
Roles: ${profile.roles[locale].join(", ")}
Summary: ${profile.summary[locale]}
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

TICKETRUSH LOAD LAB (measured results, shown on its detail page)
${labText}

UNIHUB WORKSHOP CASE STUDY (on its detail page)
${unihubText}

AI INTERVIEW PLATFORM CASE STUDY (on its detail page)
${interviewText}

DANANG NEST CASE STUDY (on its detail page)
${daNangText}

COURSEWORK (University of Science, VNU-HCM — each course tied to real project work)
${coursesText}
`.trim();
}
