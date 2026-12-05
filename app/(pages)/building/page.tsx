import Link from "next/link";
import { Suspense } from "react";
import BuildingFlow from "@/components/BuildingFlow";

export const metadata = { title: "Should I rent here?" };

type Search = Promise<{ address?: string }>;

async function Flow({ searchParams }: { searchParams: Search }) {
  const { address = "" } = await searchParams;
  return <BuildingFlow key={address} initialAddress={address} />;
}

export default function BuildingPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="mx-auto w-full max-w-lg space-y-4 p-4 pb-12">
      <Link href="/" className="text-sm text-emerald-700">
        ← Home
      </Link>
      <h1 className="text-2xl font-bold">Should I rent here?</h1>
      <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-slate-200" />}>
        <Flow searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
