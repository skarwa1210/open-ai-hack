// OWNER: Ronak. OpenAI adapter. Switch with LLM_PROVIDER=openai once we have credits.
// Not yet exercised against the live API (no key at build time): test before the demo.
import { ANALYZE_SCHEMA } from "./prompt";

export async function openaiJson(prompt: string, image?: { mime: string; base64: string }): Promise<unknown> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set in .env.local");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const content: unknown[] = [{ type: "text", text: prompt }];
  if (image) content.push({ type: "image_url", image_url: { url: `data:${image.mime};base64,${image.base64}` } });

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content }],
      response_format: { type: "json_schema", json_schema: { name: "analysis", strict: true, schema: ANALYZE_SCHEMA } },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(data.choices?.[0]?.message?.content ?? "{}");
}
