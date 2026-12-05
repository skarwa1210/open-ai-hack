"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";
import type { LetterResponse } from "@/lib/contract";
import { languageName, secondaryButtonClass } from "./ui";

export default function Letter({ letter, lang }: { letter: LetterResponse; lang: string }) {
  const [view, setView] = useState<"en" | "translated">("en");
  const [copied, setCopied] = useState<"" | "done" | "failed">("");
  const translated = letter.letter_translated && lang !== "en" ? letter.letter_translated : "";
  const text = view === "translated" && translated ? translated : letter.letter_en;

  const tabClass = (active: boolean) =>
    `min-h-11 cursor-pointer rounded-lg px-4 py-2 font-bold ${active ? "bg-ink text-white" : "text-ink hover:bg-line"}`;

  return (
    <div className="space-y-3">
      {translated && (
        <div role="tablist" aria-label="Letter language" className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 ring-1 ring-line sm:inline-grid">
          <button role="tab" aria-selected={view === "en"} className={tabClass(view === "en")} onClick={() => setView("en")}>
            English, to send
          </button>
          <button
            role="tab"
            aria-selected={view === "translated"}
            className={tabClass(view === "translated")}
            onClick={() => setView("translated")}
          >
            {languageName(lang)}, to read
          </button>
        </div>
      )}

      <article
        lang={view === "translated" && translated ? lang : "en"}
        className="print-letter rounded-sm border border-line bg-white px-5 py-7 font-serif text-[1.0625rem] leading-relaxed shadow-[0_1px_2px_rgba(20,33,61,0.08),0_8px_24px_-12px_rgba(20,33,61,0.25)] sm:px-10 sm:py-12"
      >
        <div className="max-w-[62ch] whitespace-pre-wrap">{text}</div>
      </article>

      {view === "translated" && translated && (
        <p className="text-muted">This copy is for you to understand the letter. Send the English version.</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          className={secondaryButtonClass}
          onClick={() =>
            navigator.clipboard?.writeText(letter.letter_en).then(
              () => setCopied("done"),
              () => setCopied("failed"),
            )
          }
        >
          {copied === "done" ? <Check aria-hidden className="size-5" /> : <Copy aria-hidden className="size-5" />}
          {copied === "done" ? "Copied" : "Copy English letter"}
        </button>
        <button className={secondaryButtonClass} onClick={() => window.print()}>
          <Printer aria-hidden className="size-5" /> Print
        </button>
      </div>
      {copied === "failed" && (
        <p role="alert" className="text-high">
          Copying is blocked in this browser. Select the letter text and copy it.
        </p>
      )}
    </div>
  );
}
