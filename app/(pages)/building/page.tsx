import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import BuildingFlow from "@/components/BuildingFlow";

export const metadata = { title: "Thinking of renting here" };

type Search = Promise<{ address?: string }>;

async function Flow({ searchParams }: { searchParams: Search }) {
  const { address = "" } = await searchParams;
  return <BuildingFlow key={address} initialAddress={address} />;
}

export default function BuildingPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-6 pb-16">
      <Link href="/" className="inline-flex min-h-11 items-center gap-1 font-bold text-teal">
        <ArrowLeft aria-hidden className="size-5" /> Home
      </Link>
      <h1 className="text-4xl leading-tight font-bold">Thinking of renting here?</h1>
      <Suspense fallback={<div className="h-32 max-w-2xl animate-pulse rounded-xl bg-line" />}>
        <Flow searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
