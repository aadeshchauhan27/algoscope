import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { LogoMark } from "@/components/Logo";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

const head = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--f-head" });
const body = Inter({ subsets: ["latin"], variable: "--f-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--f-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: DSA and system design, animated step by step`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: "/" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1022" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="logo">
              <LogoMark />
              {SITE_NAME}
            </Link>
            <nav aria-label="Main">
              <Link href="/dsa">DSA problems</Link>
              <Link href="/system-design">System design</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div>
              <b>{SITE_NAME}</b>
              <br />
              {SITE_TAGLINE}
            </div>
            <nav aria-label="Footer" style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              <Link href="/dsa">DSA problems</Link>
              <Link href="/system-design">System design</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
