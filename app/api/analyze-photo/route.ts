// OWNER: Ronak. Photo -> housing issues via the configured LLM provider (lib/ai).
// Falls back to the on-disk demo cache if the live call fails.
import { NextResponse } from "next/server";
import type { AnalyzeResponse, ApiError } from "@/lib/contract";
import { analyzeImage } from "@/lib/ai";
import { cacheKey, readCached, writeCached } from "@/lib/ai/cache";

const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json<ApiError>({ error: "Send multipart/form-data with an 'image' file" }, { status: 400 });
  }
  const image = form.get("image");
  const lang = String(form.get("lang") || "en");
  if (!(image instanceof File) || !image.type.startsWith("image/")) {
    return NextResponse.json<ApiError>({ error: "'image' must be an image file" }, { status: 400 });
  }
  if (image.size > MAX_BYTES) {
    return NextResponse.json<ApiError>({ error: "Image is larger than 8 MB" }, { status: 413 });
  }

  const bytes = Buffer.from(await image.arrayBuffer());
  const key = cacheKey(bytes, lang);
  try {
    const result = await analyzeImage({ mime: image.type, base64: bytes.toString("base64") }, lang);
    await writeCached(key, result);
    return NextResponse.json<AnalyzeResponse>(result);
  } catch (err) {
    const cached = await readCached(key);
    if (cached) return NextResponse.json<AnalyzeResponse>(cached);
    console.error("[analyze-photo]", err);
    return NextResponse.json<ApiError>({ error: "Could not analyze the photo right now. Please try again." }, { status: 502 });
  }
}
