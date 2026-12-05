import Link from "next/link";
import ReportFlow from "@/components/ReportFlow";

export const metadata = { title: "Something's wrong" };

export default function ReportPage() {
  return (
    <main className="mx-auto w-full max-w-lg space-y-4 p-4 pb-12">
      <Link href="/" className="text-sm text-emerald-700">
        ← Home
      </Link>
      <h1 className="text-2xl font-bold">Something&apos;s wrong at home</h1>
      <ReportFlow />
    </main>
  );
}
