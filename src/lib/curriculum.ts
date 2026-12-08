import data from "@/content/curriculum.json";
import type { L10n } from "./i18n";

export type Resource = {
  inst: string;
  title: L10n;
  lang: "PT" | "EN";
  format: L10n;
  url: string | null;
  note: L10n;
};
export type Course = {
  code: string;
  hours: number;
  kind: "required" | "elective";
  title: L10n;
  why: L10n;
  deliverable: L10n;
  resources: Resource[];
};
export type Period = { id: string; name: L10n; title: L10n; desc: L10n; courses: Course[] };

export type Track = { id: string; featured: boolean; title: L10n; desc: L10n; courses: string[] };

export const periods = data.periods as Period[];
// Um curso (trilha) é uma seleção de disciplinas do catálogo. O progresso é por disciplina,
// então concluir uma disciplina conta em todos os cursos que a incluem.
export const tracks = data.tracks as Track[];
export const trackById = (id: string) => tracks.find((t) => t.id === id);
export const courses = periods.flatMap((p) => p.courses);
export const slug = (code: string) => code.toLowerCase();
export const bySlug = (s: string) => courses.find((c) => slug(c.code) === s.toLowerCase());
export const periodOf = (code: string) => periods.find((p) => p.courses.some((c) => c.code === code))!;
export const resKey = (code: string, i: number) => `${code}#${i}`;
export const requiredHours = courses.filter((c) => c.kind === "required").reduce((a, c) => a + c.hours, 0);
export const electiveHours = courses.filter((c) => c.kind === "elective").reduce((a, c) => a + c.hours, 0);
export const trackCourses = (t: Track) => t.courses.map((code) => courses.find((c) => c.code === code)).filter(Boolean) as Course[];
