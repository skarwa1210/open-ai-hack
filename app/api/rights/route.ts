// OWNER: Ronak. Returns curated rights from data/rights.json (en + es; other languages fall back to en).
import { NextResponse } from "next/server";
import type { ApiError, RightsResponse } from "@/lib/contract";
import { getRights, isCategory } from "@/lib/rights";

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
  const rights = getRights(categories, typeof lang === "string" ? lang : "en");
  return NextResponse.json<RightsResponse>({ rights });
}
