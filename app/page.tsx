import { Building2, Camera, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import LemonMark from "@/components/LemonMark";

const FLOWS: { href: string; icon: LucideIcon; title: string; es: string; text: string }[] = [
  {
    href: "/report",
    icon: Camera,
    title: "Something's wrong at home",
    es: "Algo está mal en mi casa",
    text: "Take a photo. See your rights in your language and get a letter for your landlord.",
  },
  {
    href: "/building",
    icon: Building2,
    title: "Thinking of renting here",
    es: "Pienso alquilar aquí",
    text: "Type an address. See what city records and tenants say about the building before you sign.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-16">
      <p className="flex items-center gap-3 text-2xl font-bold">
        <LemonMark className="size-11" /> LemonAid
      </p>
      <h1 className="mt-8 max-w-xl text-4xl leading-tight font-bold sm:text-5xl">
        When life gives you lemons, file a complaint.
      </h1>
      <p className="mt-4 max-w-xl text-xl text-ink-soft">
        For New York City renters, especially if you are new here. Plain language, your language, official sources.
      </p>

      <nav aria-label="Choose what you need" className="mt-10 divide-y-2 divide-ink border-y-2 border-ink">
        {FLOWS.map(({ href, icon: Icon, title, es, text }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 py-6 transition-colors hover:bg-white sm:gap-6 sm:px-4"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-teal text-white">
              <Icon aria-hidden className="size-7" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-2xl font-bold group-hover:underline">{title}</span>
              <span lang="es" className="block font-bold text-teal">
                {es}
              </span>
              <span className="mt-1 block text-ink-soft">{text}</span>
            </span>
            <ChevronRight aria-hidden className="size-7 shrink-0 text-ink-soft" />
          </Link>
        ))}
      </nav>

      <p className="mt-8 text-muted">General information, not legal advice.</p>
    </main>
  );
}
