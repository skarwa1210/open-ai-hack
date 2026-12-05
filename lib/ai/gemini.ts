// OWNER: Ronak. Google Gemini adapter (free tier, temporary until we have OpenAI credits).
const API = "https://generativelanguage.googleapis.com/v1beta/models";

type JsonSchema = { [k: string]: unknown };

/** Gemini's responseSchema is an OpenAPI subset: it rejects additionalProperties. */
function toGeminiSchema(schema: JsonSchema): JsonSchema {
  const out: JsonSchema = {};
  for (const [k, v] of Object.entries(schema)) {
    if (k === "additionalProperties") continue;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = k === "properties"
        ? Object.fromEntries(Object.entries(v as JsonSchema).map(([pk, pv]) => [pk, toGeminiSchema(pv as JsonSchema)]))
        : toGeminiSchema(v as JsonSchema);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export async function geminiJson(
  prompt: string,
  schema: object,
  image?: { mime: string; base64: string },
  model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set in .env.local");
  const parts: unknown[] = [{ text: prompt }];
  if (image) parts.push({ inline_data: { mime_type: image.mime, data: image.base64 } });

  const res = await fetch(`${API}/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: toGeminiSchema(schema as JsonSchema),
      },
    }),
    signal: AbortSignal.timeout(image ? 30_000 : 90_000), // photos fail fast to the demo cache; translations get longer
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  return JSON.parse(text);
}
