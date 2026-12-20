import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE } from "@/content/site";

import "./globals.css";

// Self-hosted fonts: served from this site, never from a font CDN.
// Where each file came from is recorded in ./fonts/SOURCES.md.

// One variable font file covers every weight from 100 to 900.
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

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.tagline.replace(/\.$/, "")}`,
  description: `${SITE.tagline} Based in Maryland, US (remote).`,
};

// The year for the footer, worked out once and cached (Next.js won't put a
// live clock reading into a prebuilt page). Updates on the next deploy.
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${adwaitaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Hidden until focused: lets keyboard users jump past the menu. */}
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
