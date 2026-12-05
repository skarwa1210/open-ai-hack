import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Atkinson Hyperlegible is designed for low-vision readers, which also helps second-language readers.
const ui = Atkinson_Hyperlegible({
  variable: "--font-ui",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
});

// Serif only inside the landlord letter, so it reads like a printable letter.
const letter = Source_Serif_4({
  variable: "--font-letter",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: { default: "LemonAid", template: "%s | LemonAid" },
  description:
    "When life gives you lemons, file a complaint. Photo to rights to landlord letter, and building histories, for New York City renters.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ui.variable} ${letter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
