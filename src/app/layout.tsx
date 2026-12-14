import type React from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Klee_One, Noto_Sans_JP } from "next/font/google";
import { AccountProvider } from "@/account/AccountProvider";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

// Fonts are downloaded at build time and served with the site (no Google requests at runtime).
const latin = Geist({ variable: "--font-latin-src", subsets: ["latin"] });
// Japanese fonts are large; they load on demand by unicode-range instead of being preloaded.
const jp = Noto_Sans_JP({ variable: "--font-jp-src", weight: ["400", "500", "700"], preload: false });
// Klee One has textbook-style letterforms, which suit kana and kanji prompts for Learners.
const kana = Klee_One({ variable: "--font-kana-src", weight: ["400", "600"], preload: false });

export const metadata: Metadata = {
  title: { default: "Torii · Learn Japanese", template: "%s · Torii" },
  description:
    "Learn Japanese from kana to JLPT N1: kana Decks, vocabulary, kanji and grammar, scheduled with FSRS. Free, no sign-up needed.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#16130f" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${jp.variable} ${kana.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <AccountProvider>
          <SiteNav />
          <main id="main" className="flex-1 pb-20 sm:pb-0">
            {children}
          </main>
        </AccountProvider>
      </body>
    </html>
  );
}
