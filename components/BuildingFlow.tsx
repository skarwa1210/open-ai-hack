"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BuildingResponse } from "@/lib/contract";
import NewcomerTraps from "./NewcomerTraps";
import { CATEGORY_META, api, buttonClass, cardClass, formatDate, inputClass } from "./ui";

const BuildingMap = dynamic(() => import("./BuildingMap"), {
  ssr: false,
  loading: () => <div className="h-52 animate-pulse rounded-2xl bg-slate-200" />,
});

const SOURCE = {
  "311": { label: "311 complaint", className: "bg-sky-100 text-sky-800" },
  hpd: { label: "HPD violation", className: "bg-red-100 text-red-800" },
  tenant: { label: "Tenant report", className: "bg-emerald-100 text-emerald-800" },
};

export default function BuildingFlow({ initialAddress }: { initialAddress: string }) {
  const [address, setAddress] = useState(initialAddress);
  const [data, setData] = useState<BuildingResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const latest = useRef(0);

  const search = useCallback(async (query: string) => {
    const request = ++latest.current;
    setBusy(true);
    setError("");
    setData(null);
    setShowAll(false);
    try {
      const result = await api<BuildingResponse>(`/api/building?address=${encodeURIComponent(query)}`, {
        cache: "no-store",
      });
      if (request === latest.current) setData(result);
    } catch (err) {
      if (request === latest.current) setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      if (request === latest.current) setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!initialAddress) return;
    const timer = setTimeout(() => search(initialAddress), 0);
    return () => clearTimeout(timer);
  }, [initialAddress, search]);

  const active = (data?.categories ?? [])
    .filter((c) => c.city.complaints_2y + c.city.open_violations + c.tenant_reports.count > 0)
    .sort(
      (a, b) =>
        b.city.open_violations - a.city.open_violations ||
        b.city.complaints_2y + b.tenant_reports.count - (a.city.complaints_2y + a.tenant_reports.count),
    );
  const timeline = [...(data?.timeline ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <form
        className={`${cardClass} space-y-3`}
        onSubmit={(e) => {
          e.preventDefault();
          if (address.trim()) search(address.trim());
        }}
      >
        <input
          className={inputClass}
          placeholder="Address, e.g. 123 Main St, Brooklyn"
          aria-label="Building address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button className={buttonClass} disabled={!address.trim() || busy}>
          {busy ? "Searching city records…" : "Show building history"}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}

      {data && (
        <>
          <section className="space-y-2">
            <h2 className="text-lg font-semibold">{data.building.address}</h2>
            <p className="text-sm text-slate-500">
              {data.building.borough} · BBL {data.building.bbl}
            </p>
            <BuildingMap lat={data.building.lat} lon={data.building.lon} address={data.building.address} />
          </section>

          {active.length === 0 ? (
            <p className={cardClass}>No records found for this building. That doesn&apos;t guarantee there are no problems.</p>
          ) : (
            <section className="grid grid-cols-2 gap-2">
              {active.map((c) => (
                <div key={c.category} className={cardClass}>
                  <p className="font-medium">
                    {CATEGORY_META[c.category].icon} {CATEGORY_META[c.category].label}
                  </p>
                  <p className="mt-2 text-2xl font-bold">{c.city.complaints_2y}</p>
                  <p className="text-xs text-slate-500">city complaints, 2 years</p>
                  {c.city.open_violations > 0 && (
                    <p className="mt-1 text-sm font-semibold text-red-700">
                      {c.city.open_violations} open violation{c.city.open_violations > 1 ? "s" : ""}
                    </p>
                  )}
                  {c.tenant_reports.count > 0 && (
                    <p className="mt-1 text-sm font-semibold text-emerald-700">
                      {c.tenant_reports.count} tenant report{c.tenant_reports.count > 1 ? "s" : ""}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {active.length > 0 && (
            <section className={`${cardClass} space-y-2`}>
              <h2 className="font-semibold">Ask the landlord before signing</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {active.slice(0, 4).map((c) => (
                  <li key={c.category}>{CATEGORY_META[c.category].question}</li>
                ))}
              </ul>
            </section>
          )}

          {timeline.length > 0 && (
            <section className={`${cardClass} space-y-3`}>
              <h2 className="font-semibold">Timeline</h2>
              <ol className="space-y-3">
                {timeline.slice(0, showAll ? undefined : 10).map((t, i) => (
                  <li key={i} className="border-l-2 border-slate-200 pl-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${SOURCE[t.source].className}`}>
                        {SOURCE[t.source].label}
                      </span>
                      <span className="text-slate-500">{formatDate(t.date)}</span>
                    </div>
                    <p className="mt-1 break-words text-sm">
                      {CATEGORY_META[t.category].icon} {t.text}
                    </p>
                  </li>
                ))}
              </ol>
              {timeline.length > 10 && (
                <button className="text-sm font-semibold text-emerald-700 underline" onClick={() => setShowAll(!showAll)}>
                  {showAll ? "Show less" : `Show all ${timeline.length}`}
                </button>
              )}
            </section>
          )}
        </>
      )}

      <NewcomerTraps />
    </div>
  );
}
