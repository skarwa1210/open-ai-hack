import type { Category } from "@/lib/contract";

export const CATEGORY_META: Record<Category, { label: string; icon: string; question: string }> = {
  heat_hot_water: {
    label: "Heat & hot water",
    icon: "🔥",
    question: "How often did heat or hot water fail last winter, and how long did repairs take?",
  },
  mold_leak: {
    label: "Mold & leaks",
    icon: "💧",
    question: "Where have there been leaks or mold, and was the source fixed or only painted over?",
  },
  pests: {
    label: "Pests",
    icon: "🐜",
    question: "Which pests have been reported, and how often does an exterminator visit?",
  },
  plumbing: {
    label: "Plumbing",
    icon: "🚿",
    question: "Have there been clogs, backups or low water pressure in this unit?",
  },
  electrical: {
    label: "Electrical",
    icon: "⚡",
    question: "When was the wiring last inspected, and do breakers trip often?",
  },
  lead_paint: {
    label: "Paint & lead",
    icon: "🎨",
    question: "Has the unit been tested for lead paint? Can I see the lead disclosure form?",
  },
  safety_structural: {
    label: "Safety & structure",
    icon: "🏚️",
    question: "Do all doors, windows, locks and smoke and carbon monoxide detectors work?",
  },
  other: {
    label: "Other",
    icon: "📋",
    question: "What repairs are still open in this building, and when will they be finished?",
  },
};

export const LANGUAGES = [
  { code: "es", name: "Español" },
  { code: "en", name: "English" },
  { code: "zh", name: "中文" },
  { code: "hi", name: "हिन्दी" },
  { code: "bn", name: "বাংলা" },
];

export const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : "unknown date";

/** fetch that turns error responses into readable errors. */
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok || body === null) {
    throw new Error(body?.error ?? `Request failed (${res.status}). Please try again.`);
  }
  return body as T;
}

export const postJson = <T>(url: string, data: unknown) =>
  api<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const buttonClass =
  "w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40";
export const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400";
export const cardClass = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
