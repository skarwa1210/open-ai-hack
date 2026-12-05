// OWNER: Ronak. Curated rights from data/rights.json in the tenant's language
// (stored en + es; other languages translated by AI and cached; English if translation fails).
import { NextResponse } from "next/server";
import type { ApiError, RightsResponse } from "@/lib/contract";
import { getRightsLocalized, isCategory } from "@/lib/rights";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Body must be JSON: { categories, lang }" }, { status: 400 });
  }
  const { categories, lang } = (body ?? {}) as { categories?: unknown; lang?: unknown };
  if (!Array.isArray(categories) || !categories.every(isCategory)) {
    return NextResponse.json<ApiError>({ error: "categories must be an array of Category values" }, { status: 400 });
  }
  const rights = await getRightsLocalized(categories, typeof lang === "string" ? lang : "en");
  return NextResponse.json<RightsResponse>({ rights });
}
