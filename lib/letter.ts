// OWNER: Ronak. Deterministic landlord letter (no LLM): predictable, reviewable wording.
// English goes to the landlord; the Spanish copy is for the tenant's understanding.
import type { Category, DetectedIssue, LetterRequest, LetterResponse } from "@/lib/contract";

type Lang = "en" | "es";

const LEGAL_LINES: Partial<Record<Category, Record<Lang, string>>> = {
  heat_hot_water: {
    en: "During heat season (October 1 to May 31), the apartment must be at least 68°F from 6 AM to 10 PM when it is below 55°F outside, and at least 62°F from 10 PM to 6 AM. Hot water must be at least 120°F all year.",
    es: "Durante la temporada de calefacción (1 de octubre al 31 de mayo), el apartamento debe estar a por lo menos 68°F de 6 AM a 10 PM cuando afuera hace menos de 55°F, y a por lo menos 62°F de 10 PM a 6 AM. El agua caliente debe estar a por lo menos 120°F todo el año.",
  },
  mold_leak: {
    en: "NYC Local Law 55 requires you to correct mold and its underlying cause, such as leaks, using safe work practices.",
    es: "La Ley Local 55 de NYC le exige corregir el moho y su causa, como las filtraciones, con prácticas de trabajo seguras.",
  },
  pests: {
    en: "NYC Local Law 55 requires you to correct pest infestations and the conditions that allow them, using safe pest management.",
    es: "La Ley Local 55 de NYC le exige corregir las plagas y las condiciones que las permiten, con control de plagas seguro.",
  },
  lead_paint: {
    en: "Peeling paint in older buildings must be presumed to contain lead and must be repaired using safe work practices under NYC Local Law 1.",
    es: "En edificios antiguos se presume que la pintura pelada contiene plomo y debe repararse con prácticas de trabajo seguras según la Ley Local 1 de NYC.",
  },
  safety_structural: {
    en: "Each apartment must have working smoke and carbon monoxide detectors, and the building must be kept safe and in good repair.",
    es: "Cada apartamento debe tener detectores de humo y de monóxido de carbono que funcionen, y el edificio debe mantenerse seguro y en buen estado.",
  },
};

const T = {
  en: {
    to: "To: Owner / Managing Agent",
    re: (addr: string) => `Re: Request for repairs at ${addr}`,
    greeting: "Dear Owner or Managing Agent,",
    intro: (addr: string) => `I am the tenant at ${addr}. I am writing to formally request repairs for the following conditions in my apartment:`,
    law: "These conditions affect my health and safety. Under New York's warranty of habitability (Real Property Law 235-b) and the NYC Housing Maintenance Code, you are responsible for correcting them.",
    ask: "Please contact me within 7 days to schedule the repairs. I am keeping a record of these conditions, including dated photos. If they are not corrected, I may file a complaint with 311.",
    closing: "Sincerely,",
    name: "[Your name]",
    apt: "Apartment",
  },
  es: {
    to: "Para: Propietario / Agente administrador",
    re: (addr: string) => `Asunto: Solicitud de reparaciones en ${addr}`,
    greeting: "Estimado propietario o agente administrador:",
    intro: (addr: string) => `Resido en ${addr}. Le escribo para solicitar formalmente reparaciones de las siguientes condiciones en mi apartamento:`,
    law: "Estas condiciones afectan mi salud y seguridad. Según la garantía de habitabilidad de Nueva York (Ley de Bienes Raíces 235-b) y el Código de Mantenimiento de Viviendas de NYC, usted es responsable de corregirlas.",
    ask: "Por favor, comuníquese conmigo dentro de 7 días para programar las reparaciones. Estoy guardando un registro de estas condiciones, incluidas fotos con fecha. Si no se corrigen, puedo presentar una queja al 311.",
    closing: "Atentamente,",
    name: "[Su nombre]",
    apt: "Apartamento",
  },
} as const;

function formatDate(lang: Lang, now: Date): string {
  return now.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "America/New_York" });
}

function render(lang: Lang, req: LetterRequest, issues: DetectedIssue[], now: Date): string {
  const t = T[lang];
  const addr = req.unit ? `${req.address}, ${t.apt} ${req.unit}` : req.address;
  const list = issues.map((i, n) => {
    const label = lang === "en" ? i.label_en || i.label : i.label;
    const evidence = lang === "en" ? i.evidence_en || i.evidence : i.evidence;
    return `${n + 1}. ${label}${evidence ? `: ${evidence}` : ""}`;
  });
  const categories = [...new Set(issues.map((i) => i.category))];
  const legal = categories.map((c) => LEGAL_LINES[c]?.[lang]).filter(Boolean);
  return [
    formatDate(lang, now), "", t.to, t.re(addr), "", t.greeting, "", t.intro(addr), "", ...list, "",
    t.law, ...legal.flatMap((line) => ["", line]), "", t.ask, "", t.closing, req.tenant_name?.trim() || t.name,
  ].join("\n");
}

export function buildLetter(req: LetterRequest, now = new Date()): LetterResponse {
  const base = (req.lang || "en").toLowerCase().split("-")[0];
  const letter_en = render("en", req, req.issues, now);
  // The English letter uses label_en / evidence_en; the tenant's copy uses their language.
  return base === "es" ? { letter_en, letter_translated: render("es", req, req.issues, now) } : { letter_en };
}
