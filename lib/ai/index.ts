// OWNER: Ronak. One switch for the whole app: LLM_PROVIDER=gemini (default) | openai.
import type { AnalyzeResponse } from "@/lib/contract";
import { geminiJson } from "./gemini";
import { openaiJson } from "./openai";
import { ANALYZE_SCHEMA, analyzePrompt, sanitizeAnalysis } from "./prompt";

export type ImageInput = { mime: string; base64: string };

export function provider(): "gemini" | "openai" {
  return process.env.LLM_PROVIDER === "openai" ? "openai" : "gemini";
}

function call(prompt: string, schema: object, image: ImageInput | undefined, model: string | undefined): Promise<unknown> {
  return provider() === "openai" ? openaiJson(prompt, schema, image, model) : geminiJson(prompt, schema, image, model);
}

/**
 * Structured JSON from the configured provider. `quality` prefers the stronger model (translation of
 * legal text) and falls back to the default model if it fails (the Gemini free tier caps the stronger
 * model at 20 requests a day).
 */
export async function llmJson(prompt: string, schema: object, image?: ImageInput, quality = false): Promise<unknown> {
  const strong = provider() === "openai" ? process.env.OPENAI_QUALITY_MODEL : process.env.GEMINI_QUALITY_MODEL || "gemini-3.5-flash";
  if (!quality || !strong) return call(prompt, schema, image, undefined);
  try {
    return await call(prompt, schema, image, strong);
  } catch (err) {
    console.warn("[llm] quality model failed, using the default model:", String(err).slice(0, 160));
    return call(prompt, schema, image, undefined);
  }
}

export async function analyzeImage(image: ImageInput, lang: string): Promise<AnalyzeResponse> {
  return sanitizeAnalysis(await llmJson(analyzePrompt(lang), ANALYZE_SCHEMA, image));
}
