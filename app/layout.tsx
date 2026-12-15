import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Poppins, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import PwaRegister from "@/components/PwaRegister";
import Tr from "@/components/Tr";
import { PREFS_SCRIPT } from "@/lib/prefs-script";
import InlineScript from "@/components/InlineScript";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const sinhala = Noto_Sans_Sinhala({ variable: "--font-sinhala", subsets: ["sinhala"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "English Master 3D – Grammar, 1000 Verbs & Conversations (සිංහල)",
  description:
    "Learn English with Sinhala meanings: full grammar, 1000+ verbs in every pattern, idioms, phrases, 10 conversation books and real conversation videos.",
  appleWebApp: { capable: true, title: "English Master", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a1f" },
  ],
  width: "device-width",
  initialScale: 1,
};

const FOOTER = [
  { href: "/grammar", en: "Grammar", si: "ව්‍යාකරණ" },
  { href: "/grammar/verbs", en: "1000 Verbs", si: "ක්‍රියා පද 1000" },
  { href: "/grammar/be", en: "Verb Be", si: "Verb Be" },
  { href: "/grammar/either", en: "Either", si: "Either" },
  { href: "/grammar/neither", en: "Neither", si: "Neither" },
  { href: "/grammar/if", en: "If", si: "If" },
  { href: "/grammar/would", en: "Would", si: "Would" },
  { href: "/grammar/used-to", en: "Used to", si: "Used to" },
  { href: "/books", en: "Books", si: "පොත්" },
  { href: "/videos", en: "Videos", si: "වීඩියෝ" },
  { href: "/shadowing", en: "Shadowing practice", si: "Shadowing පුහුණුව" },
  { href: "/account", en: "My account", si: "මගේ ගිණුම" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning className={`${poppins.variable} ${sinhala.variable} h-full antialiased`}>
      <head>
        <InlineScript html={PREFS_SCRIPT} />
      </head>
      <body className="min-h-full flex flex-col">
        <Nav />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-24 pt-6">{children}</main>
        <footer className="no-print border-t" style={{ borderColor: "var(--border)" }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-4 sm:items-center justify-between text-sm" style={{ color: "var(--muted)" }}>
            <div>
              <div className="font-bold" style={{ color: "var(--text)" }}>English Master 3D</div>
              <div className="si">ඉංග්‍රීසි සිංහලෙන් ඉගෙන ගන්න</div>
            </div>
            <nav className="flex flex-wrap gap-x-5 gap-y-2">
              {FOOTER.map((l) => (
                <Link key={l.href} href={l.href} className="hover:underline">
                  <Tr en={l.en} si={l.si} />
                </Link>
              ))}
            </nav>
          </div>
        </footer>
        <PwaRegister />
      </body>
    </html>
  );
}
