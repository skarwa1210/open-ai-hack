// OWNER: Ronak. OpenAI adapter. Switch with LLM_PROVIDER=openai once we have credits.
// Not yet exercised against the live API (no key at build time): test before the demo.
export async function openaiJson(
  prompt: string,
  schema: object,
  image?: { mime: string; base64: string },
  model = process.env.OPENAI_MODEL || "gpt-4o-mini",
): Promise<unknown> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set in .env.local");
  const content: unknown[] = [{ type: "text", text: prompt }];
  if (image) content.push({ type: "image_url", image_url: { url: `data:${image.mime};base64,${image.base64}` } });

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content }],
      response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema } },
    }),
    signal: AbortSignal.timeout(image ? 30_000 : 90_000), // photos fail fast to the demo cache; translations get longer
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(data.choices?.[0]?.message?.content ?? "{}");
}
