// OWNER: Ronak. Demo safety net: every successful analysis is saved to disk keyed by
// photo hash + language, and served from there if the live model call fails on stage.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AnalyzeResponse } from "@/lib/contract";

const DIR = path.join(process.cwd(), "data", "demo-cache");

export function cacheKey(bytes: Buffer, lang: string): string {
  return `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}-${lang}`;
}

export async function readCached(key: string): Promise<AnalyzeResponse | null> {
  try {
    return JSON.parse(await readFile(path.join(DIR, `${key}.json`), "utf8")) as AnalyzeResponse;
  } catch {
    return null;
  }
}

export async function writeCached(key: string, value: AnalyzeResponse): Promise<void> {
  try {
    await mkdir(DIR, { recursive: true });
    await writeFile(path.join(DIR, `${key}.json`), JSON.stringify(value, null, 2));
  } catch {
    // Read-only filesystem (e.g. serverless deploy): caching is best-effort.
  }
}
