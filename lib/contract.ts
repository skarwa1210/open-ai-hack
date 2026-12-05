// Shared API contract. Source of truth for every route and screen.
// Change only after posting on issue #1 (see section 8 of the issue).

export const CATEGORIES = [
  "heat_hot_water",
  "mold_leak",
  "pests",
  "plumbing",
  "electrical",
  "lead_paint",
  "safety_structural",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  heat_hot_water: "Heat & hot water",
  mold_leak: "Mold & leaks",
  pests: "Pests",
  plumbing: "Plumbing",
  electrical: "Electrical",
  lead_paint: "Lead paint",
  safety_structural: "Safety & structure",
  other: "Other",
};

export type Severity = "low" | "medium" | "high";

// POST /api/analyze-photo  (multipart/form-data: image: File, lang: string)
export type DetectedIssue = {
  category: Category;
  label: string; // short, in the requested language
  severity: Severity;
  evidence: string; // what in the photo supports this
  confidence: number; // 0..1
  label_en?: string; // English versions, used in the letter to the landlord
  evidence_en?: string;
};

export type AnalyzeResponse = {
  issues: DetectedIssue[];
  summary: string; // in the requested language
};

// GET /api/building?address=...
export type BuildingInfo = {
  bbl: string;
  bin?: string;
  address: string;
  borough: string;
  lat: number;
  lon: number;
};

export type CategoryHistory = {
  category: Category;
  city: { complaints_2y: number; open_violations: number; last_date?: string };
  tenant_reports: { count: number; last_date?: string };
};

export type TimelineEvent = {
  date: string; // ISO date
  source: "311" | "hpd" | "tenant";
  category: Category;
  text: string;
};

export type BuildingResponse = {
  building: BuildingInfo;
  categories: CategoryHistory[];
  timeline: TimelineEvent[];
};

// POST /api/rights  body: RightsRequest
export type RightsRequest = { categories: Category[]; lang: string };

export type Right = {
  category: Category;
  rule: string; // plain language, in the requested language
  what_to_do: string;
  source_url: string; // official nyc.gov / ny.gov page
};

export type RightsResponse = { rights: Right[] };

// POST /api/letter  body: LetterRequest
export type LetterRequest = {
  address: string;
  issues: DetectedIssue[];
  lang: string;
  tenant_name?: string;
  unit?: string;
};

export type LetterResponse = {
  letter_en: string; // always English, this is what goes to the landlord
  letter_translated?: string; // tenant's language, for their understanding
};

// POST /api/reports  body: ReportRequest
export type ReportRequest = { bbl: string; categories: Category[]; note?: string };
export type ReportResponse = { id: string };

// GET /api/reports?bbl=...
export type TenantReport = ReportRequest & { id: string; created_at: string };
export type ReportsResponse = { reports: TenantReport[] };

// Error shape for every route
export type ApiError = { error: string };
