"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  AnalyzeResponse,
  BuildingResponse,
  Category,
  LetterResponse,
  RightsResponse,
} from "@/lib/contract";
import { CATEGORY_META, LANGUAGES, api, buttonClass, cardClass, inputClass, postJson } from "./ui";

const SEVERITY = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-amber-100 text-amber-800",
  high: "bg-red-100 text-red-800",
};

/** Phone photos are large; shrink before upload. Falls back to the original file. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.85),
    );
  } catch {
    return file;
  }
}

export default function ReportFlow() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [lang, setLang] = useState("es");
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [rights, setRights] = useState<RightsResponse | null>(null);
  const [letter, setLetter] = useState<LetterResponse | null>(null);
  const [savedAddress, setSavedAddress] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Free the previous preview when the photo changes or the page closes.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const categories: Category[] = [...new Set(analysis?.issues.map((i) => i.category) ?? [])];

  function reset() {
    setAnalysis(null);
    setRights(null);
    setLetter(null);
    setSavedAddress("");
    setError("");
  }

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  const analyze = () =>
    run("analyze", async () => {
      reset();
      const form = new FormData();
      form.append("image", await shrink(file!), "photo.jpg");
      form.append("lang", lang);
      const result = await api<AnalyzeResponse>("/api/analyze-photo", { method: "POST", body: form });
      setAnalysis(result);
      if (result.issues.length > 0) {
        const found = [...new Set(result.issues.map((i) => i.category))];
        setRights(await postJson<RightsResponse>("/api/rights", { categories: found, lang }));
      }
    });

  const writeLetter = () =>
    run("letter", async () => {
      setCopied(false);
      setLetter(
        await postJson<LetterResponse>("/api/letter", {
          address: address.trim(),
          issues: analysis!.issues,
          lang,
          tenant_name: name.trim() || undefined,
        }),
      );
    });

  const save = () =>
    run("save", async () => {
      const { building } = await api<BuildingResponse>(
        `/api/building?address=${encodeURIComponent(address.trim())}`,
      );
      await postJson("/api/reports", {
        bbl: building.bbl,
        categories,
        note: note.trim() || undefined,
      });
      setSavedAddress(building.address);
    });

  return (
    <div className="space-y-4">
      <section className={`${cardClass} space-y-3`}>
        <h2 className="font-semibold">1. Show us the problem</h2>
        <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 text-slate-500">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your photo of the problem" className="max-h-72 w-full object-contain" />
          ) : (
            <span>📷 Take or choose a photo</span>
          )}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={!!busy}
            onChange={(e) => {
              const next = e.target.files?.[0] ?? null;
              setFile(next);
              setPreview(next ? URL.createObjectURL(next) : "");
              reset();
            }}
          />
        </label>
        <label className="block text-sm font-medium">
          Your language
          <select
            className={`${inputClass} mt-1`}
            value={lang}
            disabled={!!busy}
            onChange={(e) => {
              setLang(e.target.value);
              reset();
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <button className={buttonClass} disabled={!file || !!busy} onClick={analyze}>
          {busy === "analyze" ? "Looking at your photo…" : "Check my photo"}
        </button>
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}

      {analysis && (
        <section className={`${cardClass} space-y-3`}>
          <h2 className="font-semibold">2. What we see</h2>
          <p lang={lang}>{analysis.summary}</p>
          {analysis.issues.length === 0 && (
            <p className="text-slate-600">No housing problem detected. Try a closer, brighter photo.</p>
          )}
          {analysis.issues.map((issue, i) => (
            <div key={i} className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium">
                  {CATEGORY_META[issue.category].icon} {issue.label}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${SEVERITY[issue.severity]}`}>
                  {issue.severity}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{issue.evidence}</p>
              <p className="mt-1 text-xs text-slate-400">{Math.round(issue.confidence * 100)}% confidence</p>
            </div>
          ))}
        </section>
      )}

      {rights && (
        <section className={`${cardClass} space-y-3`}>
          <h2 className="font-semibold">3. Your rights</h2>
          {rights.rights.map((r, i) => (
            <div key={i} lang={lang} className="border-l-4 border-emerald-600 pl-3">
              <p className="font-medium">
                {CATEGORY_META[r.category].icon} {r.rule}
              </p>
              <p className="mt-1 text-sm text-slate-700">{r.what_to_do}</p>
              <a href={r.source_url} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 underline">
                Official source
              </a>
            </div>
          ))}
          <p className="text-xs text-slate-500">General information, not legal advice.</p>
        </section>
      )}

      {analysis && analysis.issues.length > 0 && (
        <>
          <section className={`${cardClass} space-y-3`}>
            <h2 className="font-semibold">4. Write to your landlord</h2>
            <input
              className={inputClass}
              placeholder="Building address, e.g. 123 Main St, Brooklyn"
              aria-label="Building address"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setLetter(null);
                setSavedAddress("");
              }}
            />
            <input
              className={inputClass}
              placeholder="Your name (optional)"
              aria-label="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setLetter(null);
              }}
            />
            <button className={buttonClass} disabled={!address.trim() || !!busy} onClick={writeLetter}>
              {busy === "letter" ? "Writing…" : "Draft my letter"}
            </button>
            {letter && (
              <div className="space-y-3">
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-sans text-sm">
                  {letter.letter_en}
                </pre>
                <button
                  className="text-sm font-semibold text-emerald-700 underline"
                  onClick={() =>
                    navigator.clipboard?.writeText(letter.letter_en).then(
                      () => setCopied(true),
                      () => setError("Could not copy. Select the text and copy it manually."),
                    )
                  }
                >
                  {copied ? "Copied ✓" : "Copy English letter"}
                </button>
                {letter.letter_translated && (
                  <details>
                    <summary className="cursor-pointer text-sm font-medium">Read it in your language</summary>
                    <pre lang={lang} className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-sans text-sm">
                      {letter.letter_translated}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </section>

          <section className={`${cardClass} space-y-3`}>
            <h2 className="font-semibold">5. Warn the next tenant</h2>
            <p className="text-sm text-slate-600">
              Add this anonymously to the building&apos;s history. Your photo and name are not saved. Don&apos;t put
              personal details in the note.
            </p>
            {savedAddress ? (
              <>
                <p className="font-medium text-emerald-700">✓ Added to {savedAddress}</p>
                <Link className={`${buttonClass} block text-center`} href={`/building?address=${encodeURIComponent(address.trim())}`}>
                  See the building history
                </Link>
              </>
            ) : (
              <>
                <input
                  className={inputClass}
                  maxLength={500}
                  placeholder="Short note (optional)"
                  aria-label="Short note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button className={buttonClass} disabled={!address.trim() || !!busy} onClick={save}>
                  {busy === "save" ? "Saving…" : "Add anonymous report"}
                </button>
                {!address.trim() && <p className="text-sm text-slate-500">Enter the building address above first.</p>}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
