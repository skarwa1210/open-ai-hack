import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import ReportFlow from "@/components/ReportFlow";

export const metadata = { title: "Something's wrong at home" };

export default function ReportPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-5 py-6 pb-16">
      <Link href="/" className="inline-flex min-h-11 items-center gap-1 font-bold text-teal">
        <ArrowLeft aria-hidden className="size-5" /> Home
      </Link>
      <h1 className="text-4xl leading-tight font-bold">Something&apos;s wrong at home</h1>
      <ReportFlow />
    </main>
  );
}
