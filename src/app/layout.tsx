import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE } from "@/content/site";
import { INTRO_SCRIPT } from "@/lib/introScript";
import { siteUrl } from "@/lib/siteUrl";

import "./globals.css";

// Font sources: ./fonts/SOURCES.md

const adwaitaSans = localFont({
  src: "./fonts/AdwaitaSans-Latin.woff2",
  weight: "100 900",
  variable: "--font-adwaita-sans",
  fallback: ["Inter", "system-ui", "sans-serif"],
});

const jetbrainsMono = localFont({
  src: [
    { path: "./fonts/JetBrainsMono-Regular.woff2", weight: "400" },
    { path: "./fonts/JetBrainsMono-Bold.woff2", weight: "700" },
  ],
  variable: "--font-jetbrains-mono",
  fallback: ["ui-monospace", "monospace"],
  // The size-matched fallback is based on Arial, which is not monospace.
  adjustFontFallback: false,
});

const TITLE = `${SITE.name}: Data Insights and Reporting Specialist`;
const DESCRIPTION = `${SITE.tagline} I automate reporting at work and build data pipelines on the side. Maryland, US (remote).`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

// Cached: Next.js won't prerender a live clock. Updates on the next deploy.
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The intro script sets data-intro on <html> before React loads.
    <html
      lang="en"
      className={`${adwaitaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-20 rounded-sm bg-highlight px-4 py-2 font-medium text-on-highlight focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        {/* tabIndex -1 lets the skip link move keyboard focus here. */}
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter year={await getCurrentYear()} />
      </body>
    </html>
  );
}
