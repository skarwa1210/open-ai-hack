import Link from "next/link";

const FLOWS = [
  {
    href: "/report",
    icon: "📷",
    title: "Something's wrong",
    subtitle: "Algo está mal",
    text: "Take a photo of a problem at home. See your rights in your language and get a letter for your landlord.",
  },
  {
    href: "/building",
    icon: "🔎",
    title: "Should I rent here?",
    subtitle: "¿Debo alquilar aquí?",
    text: "Look up an address. See what city records and tenant reports show before you sign.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-lg space-y-4 p-4 pb-12">
      <header className="py-6">
        <h1 className="text-3xl font-bold">Know your home, know your rights</h1>
        <p className="mt-2 text-slate-600">Help for New York City renters, especially if you are new here.</p>
      </header>
      {FLOWS.map((flow) => (
        <Link
          key={flow.href}
          href={flow.href}
          className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-600"
        >
          <span className="text-4xl" aria-hidden>
            {flow.icon}
          </span>
          <h2 className="mt-3 text-xl font-semibold">{flow.title}</h2>
          <p lang="es" className="text-sm text-emerald-700">
            {flow.subtitle}
          </p>
          <p className="mt-2 text-slate-600">{flow.text}</p>
        </Link>
      ))}
      <p className="text-xs text-slate-500">General information, not legal advice.</p>
    </main>
  );
}
