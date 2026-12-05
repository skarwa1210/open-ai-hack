"use client";

import { Camera, CircleCheck, ExternalLink, ImageUp, LoaderCircle, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  AnalyzeResponse,
  BuildingResponse,
  Category,
  LetterResponse,
  RightsResponse,
  Severity,
} from "@/lib/contract";
import Letter from "./Letter";
import {
  CATEGORY_META,
  LANGUAGES,
  api,
  buttonClass,
  inputClass,
  labelClass,
  panelClass,
  postJson,
} from "./ui";

const SEVERITY: Record<Severity, { label: string; className: string }> = {
  high: { label: "Serious", className: "bg-high-wash text-high ring-high" },
  medium: { label: "Needs repair", className: "bg-medium-wash text-medium ring-medium" },
  low: { label: "Minor", className: "bg-low-wash text-low ring-low" },
};

const PHASES = ["Uploading your photo", "Looking for problems in the photo", "Finding your rights"];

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

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className={`${panelClass} space-y-4`}>
      <h2 id={`step-${n}`} className="flex items-baseline gap-3 text-2xl font-bold">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-lg text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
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
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState("");
  const [errorAt, setErrorAt] = useState("");

  // Free the previous preview when the photo changes or the page closes.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  // Show progress while the photo is analysed; it takes a few seconds.
  useEffect(() => {
    if (busy !== "analyze") return;
    const timer = setInterval(() => setPhase((p) => Math.min(p + 1, PHASES.length - 1)), 2500);
    return () => clearInterval(timer);
  }, [busy]);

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
      setError(err instanceof Error ? err.message : "That step did not finish. Try again.");
      setErrorAt(label);
    } finally {
      setBusy("");
    }
  }

  const analyze = () => {
    setPhase(0);
    return run("analyze", async () => {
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
  };

  const writeLetter = () =>
    run("letter", async () => {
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

  const errorFor = (step: string) => error && errorAt === step && (
    <div role="alert" className="flex gap-3 rounded-xl border-2 border-high bg-high-wash p-4">
      <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-high" />
      <p>
        <strong>{error}</strong> Your photo and answers are still here, so you can try that step again.
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <Step n={1} title="Show us the problem">
        <label className="group relative flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-ink-soft bg-paper text-center hover:border-teal focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-teal">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your photo of the problem" className="max-h-80 w-full object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-2 p-6">
              <Camera aria-hidden className="size-10 text-teal" />
              <span className="text-lg font-bold">Take a photo or choose one</span>
              <span className="text-muted">Mold, leaks, pests, broken heaters, peeling paint</span>
            </span>
          )}
          {preview && (
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 font-bold shadow">
              <ImageUp aria-hidden className="size-4" /> Change photo
            </span>
          )}
          {busy === "analyze" && <span aria-hidden className="absolute inset-0 animate-pulse bg-teal/15" />}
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
        <label className={labelClass}>
          Your language
          <select
            className={inputClass}
            value={lang}
            disabled={!!busy}
            onChange={(e) => {
              setLang(e.target.value);
              reset();
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} lang={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <button className={buttonClass} disabled={!file || !!busy} onClick={analyze}>
          {busy === "analyze" ? (
            <>
              <LoaderCircle aria-hidden className="size-5 animate-spin" /> {PHASES[phase]}
            </>
          ) : (
            "Check my photo"
          )}
        </button>
        <p aria-live="polite" className="sr-only">
          {busy === "analyze" ? PHASES[phase] : ""}
        </p>
      </Step>

      {busy === "analyze" && (
        <div aria-hidden className="animate-pulse space-y-3">
          <div className="h-8 w-1/2 rounded bg-line" />
          <div className="h-20 rounded-xl bg-line" />
          <div className="h-20 rounded-xl bg-line" />
        </div>
      )}

      {errorFor("analyze")}

      {analysis && (
        <Step n={2} title="What we see">
          <p lang={lang} className="text-lg">
            {analysis.summary}
          </p>
          {analysis.issues.length === 0 ? (
            <p className="rounded-lg bg-paper p-4">
              No housing problem found in this photo. Try a closer, brighter photo of the problem.
            </p>
          ) : (
            <ul className="space-y-3">
              {analysis.issues.map((issue, i) => {
                const Icon = CATEGORY_META[issue.category].icon;
                const severity = SEVERITY[issue.severity];
                return (
                  <li key={i} className="rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span lang={lang} className="flex items-center gap-2 text-lg font-bold">
                        <Icon aria-hidden className="size-5 shrink-0" /> {issue.label}
                      </span>
                      <span className={`rounded-md px-2 py-0.5 font-bold ring-1 ${severity.className}`}>
                        {severity.label}
                      </span>
                    </div>
                    <p lang={lang} className="mt-1">
                      {issue.evidence}
                    </p>
                    <p className="mt-1 text-muted">{Math.round(issue.confidence * 100)}% sure</p>
                  </li>
                );
              })}
            </ul>
          )}
        </Step>
      )}

      {rights && (
        <Step n={3} title="Your rights">
          <ul className="space-y-4">
            {rights.rights.map((r, i) => {
              const Icon = CATEGORY_META[r.category].icon;
              return (
                <li key={i} lang={lang} className="border-l-4 border-teal pl-4">
                  <p className="flex gap-2 font-bold">
                    <Icon aria-hidden className="mt-1 size-5 shrink-0 text-teal" /> {r.rule}
                  </p>
                  <p className="mt-1">{r.what_to_do}</p>
                  <a
                    href={r.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-bold text-teal underline underline-offset-4"
                  >
                    Official source <ExternalLink aria-hidden className="size-4" />
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="text-muted">General information, not legal advice.</p>
        </Step>
      )}

      {analysis && analysis.issues.length > 0 && (
        <>
          <Step n={4} title="Write to your landlord">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                Building address
                <input
                  className={inputClass}
                  placeholder="For example, 260 Ocean Parkway, Brooklyn"
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setLetter(null);
                    setSavedAddress("");
                  }}
                />
              </label>
              <label className={labelClass}>
                Your name <span className="font-normal text-muted">(optional)</span>
                <input
                  className={inputClass}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setLetter(null);
                  }}
                />
              </label>
            </div>
            <button className={buttonClass} disabled={!address.trim() || !!busy} onClick={writeLetter}>
              {busy === "letter" && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
              {busy === "letter" ? "Writing your letter" : "Write my letter"}
            </button>
            {errorFor("letter")}
            {letter && <Letter letter={letter} lang={lang} />}
          </Step>

          <Step n={5} title="Warn the next tenant">
            <p>
              Add this problem to the building&apos;s public history, without your name or photo. The next person who
              looks up this address will see it.
            </p>
            {savedAddress ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 rounded-lg bg-teal-wash p-4 font-bold text-teal-dark">
                  <CircleCheck aria-hidden className="size-6 shrink-0" /> Added to {savedAddress}
                </p>
                <Link className={buttonClass} href={`/building?address=${encodeURIComponent(address.trim())}`}>
                  See the building history
                </Link>
              </div>
            ) : (
              <>
                <label className={labelClass}>
                  Short note <span className="font-normal text-muted">(optional, no names or apartment numbers)</span>
                  <input className={inputClass} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
                </label>
                <button className={buttonClass} disabled={!address.trim() || !!busy} onClick={save}>
                  {busy === "save" && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
                  {busy === "save" ? "Adding your report" : "Add my report anonymously"}
                </button>
                {!address.trim() && <p className="text-muted">Enter the building address in step 4 first.</p>}
                {errorFor("save")}
              </>
            )}
          </Step>
        </>
      )}
    </div>
  );
}
