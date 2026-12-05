"use client";

import { useState } from "react";
import { cardClass, inputClass } from "./ui";

export default function NewcomerTraps() {
  const [rent, setRent] = useState("");
  const [deposit, setDeposit] = useState("");
  const [brokerFee, setBrokerFee] = useState("");

  const overDeposit = Number(rent) > 0 && Number(deposit) > Number(rent);
  const depositOk = Number(rent) > 0 && deposit !== "" && !overDeposit;

  return (
    <section className={`${cardClass} space-y-3`}>
      <h2 className="font-semibold">Check for newcomer traps</h2>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm">
          Monthly rent ($)
          <input className={inputClass} type="number" min="0" inputMode="decimal" value={rent} onChange={(e) => setRent(e.target.value)} />
        </label>
        <label className="text-sm">
          Deposit asked ($)
          <input className={inputClass} type="number" min="0" inputMode="decimal" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
        </label>
      </div>
      {overDeposit && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          ⚠️ This deposit is more than one month&apos;s rent. In New York, most residential deposits are limited to one
          month.
        </p>
      )}
      {depositOk && (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">✓ Deposit is within one month&apos;s rent.</p>
      )}
      <label className="block text-sm">
        Are you asked to pay a broker fee?
        <select className={inputClass} value={brokerFee} onChange={(e) => setBrokerFee(e.target.value)}>
          <option value="">Choose…</option>
          <option value="landlord">Yes, and the landlord hired the broker (or posted the listing through them)</option>
          <option value="me">Yes, but I hired the broker myself</option>
          <option value="no">No</option>
        </select>
      </label>
      {brokerFee === "landlord" && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          ⚠️ Under NYC&apos;s FARE Act (since June 11, 2025), you should not pay a broker the landlord hired.
        </p>
      )}
      {brokerFee === "me" && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          A fee can apply when you hired the broker. Get the amount in writing first.
        </p>
      )}
      <p className="text-xs text-slate-500">
        General information, not legal advice. Sources:{" "}
        <a className="underline" target="_blank" rel="noreferrer" href="https://www.nyc.gov/site/dca/about/FAQ-Broker-Fees.page">
          NYC broker fee FAQ
        </a>
        {" · "}
        <a className="underline" target="_blank" rel="noreferrer" href="https://ag.ny.gov/resources/individuals/tenants-homeowners/tenants">
          NY Attorney General tenant rights
        </a>
      </p>
    </section>
  );
}
