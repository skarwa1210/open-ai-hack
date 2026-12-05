// OWNER: Ronak. Template landlord letter (lib/letter.ts). No LLM, no key needed.
import { NextResponse } from "next/server";
import type { ApiError, LetterRequest, LetterResponse } from "@/lib/contract";
import { buildLetter } from "@/lib/letter";
import { isCategory } from "@/lib/rights";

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
  const letter = buildLetter({
    address: body.address.trim(),
    issues,
    lang: typeof body.lang === "string" ? body.lang : "en",
    tenant_name: typeof body.tenant_name === "string" ? body.tenant_name : undefined,
    unit: typeof body.unit === "string" && body.unit.trim() ? body.unit.trim() : undefined,
  });
  return NextResponse.json<LetterResponse>(letter);
}
