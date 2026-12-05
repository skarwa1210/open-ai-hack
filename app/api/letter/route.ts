// OWNER: Ronak. Template landlord letter (lib/letter.ts): always English for the landlord.
// The tenant's copy: hand-written template for es; pre-translated template sentences for other languages.
import { NextResponse } from "next/server";
import type { ApiError, LetterRequest, LetterResponse } from "@/lib/contract";
import { buildLetter, buildTranslatedCopy } from "@/lib/letter";
import { isCategory } from "@/lib/rights";
import { translateTexts } from "@/lib/ai/translate";

export async function POST(req: Request) {
  let body: Partial<LetterRequest>;
  try {
    body = (await req.json()) as Partial<LetterRequest>;
  } catch {
    return NextResponse.json<ApiError>({ error: "Body must be JSON" }, { status: 400 });
  }
  if (typeof body.address !== "string" || !body.address.trim()) {
    return NextResponse.json<ApiError>({ error: "address is required" }, { status: 400 });
  }
  const issues = Array.isArray(body.issues) ? body.issues.filter((i) => i && isCategory(i.category) && typeof i.label === "string") : [];
  if (!issues.length) {
    return NextResponse.json<ApiError>({ error: "issues must contain at least one detected issue" }, { status: 400 });
  }
  const request: LetterRequest = {
    address: body.address.trim(),
    issues,
    lang: typeof body.lang === "string" ? body.lang : "en",
    tenant_name: typeof body.tenant_name === "string" ? body.tenant_name : undefined,
    unit: typeof body.unit === "string" && body.unit.trim() ? body.unit.trim() : undefined,
  };
  const letter = buildLetter(request);
  const base = request.lang.toLowerCase().split("-")[0];
  if (base !== "en" && !letter.letter_translated) {
    letter.letter_translated = await buildTranslatedCopy(request, base, (texts) => translateTexts(texts, base, "rights"));
  }
  return NextResponse.json<LetterResponse>(letter);
}
