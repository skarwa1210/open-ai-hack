// OWNER: Ronak. One switch for the whole app: LLM_PROVIDER=gemini (default) | openai.
import type { AnalyzeResponse } from "@/lib/contract";
import { geminiJson } from "./gemini";
import { openaiJson } from "./openai";
import { analyzePrompt, sanitizeAnalysis } from "./prompt";

export type ImageInput = { mime: string; base64: string };

export function provider(): "gemini" | "openai" {
  return process.env.LLM_PROVIDER === "openai" ? "openai" : "gemini";
}

export async function analyzeImage(image: ImageInput, lang: string): Promise<AnalyzeResponse> {
  const call = provider() === "openai" ? openaiJson : geminiJson;
  return sanitizeAnalysis(await call(analyzePrompt(lang), image));
}
