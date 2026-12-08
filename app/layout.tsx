import type { Metadata, Viewport } from "next";
import { Poppins, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import PwaRegister from "@/components/PwaRegister";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const sinhala = Noto_Sans_Sinhala({ variable: "--font-sinhala", subsets: ["sinhala"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "English Master 3D – Grammar, 1000 Verbs & Conversations (සිංහල)",
  description:
    "Learn English with Sinhala meanings: full grammar, 1000+ verbs in every pattern, idioms, phrases, 10 conversation books and real conversation videos.",
  appleWebApp: { capable: true, title: "English Master", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0f1535",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${sinhala.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Nav />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 pb-24 pt-4">{children}</main>
        <footer className="no-print text-center text-sm py-8" style={{ color: "var(--muted)" }}>
          English Master 3D · ඉංග්‍රීසි සිංහලෙන් ඉගෙන ගන්න
        </footer>
        <PwaRegister />
      </body>
    </html>
  );
}
