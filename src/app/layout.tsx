import type { Metadata, Viewport } from "next";
import { Quicksand, Open_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollCraftRoot } from "@/components/motion/ScrollCraftRoot";
import { JsonLd, organisationJsonLd } from "@/components/seo/JsonLd";
import { getCapabilities, getSectors, getSolutions } from "@/lib/content";
import { SITE } from "@/lib/site";
import { TWITTER_SITE } from "@/lib/seo";

// The two faces of the original gartsafrica.com: Quicksand for headings, Open Sans for text.
const display = Quicksand({ subsets: ["latin"], weight: "variable", variable: "--font-quicksand", display: "swap" });
const text = Open_Sans({ subsets: ["latin"], weight: "variable", variable: "--font-open-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: research, data intelligence and technology`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: SITE.url,
  },
  twitter: { card: "summary_large_image", site: TWITTER_SITE },
};

export const viewport: Viewport = {
  themeColor: "#f5f3ec",
  // The site is designed light-only (grounds carry their own dark chapters). Declaring it stops
  // browser force-dark modes from repainting the grounds and inverting product hues.
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nav = {
    capabilities: getCapabilities().map((c) => ({ slug: c.slug, title: c.title, summary: c.summary })),
    solutions: getSolutions().map((s) => ({ slug: s.slug, name: s.name, tagline: s.tagline, category: s.category })),
    sectors: getSectors().map((s) => ({ slug: s.slug, title: s.title })),
  };

  return (
    <html lang="en-GB" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint so scroll reveals never hide content without JS. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="ground-paper min-h-dvh">
        <JsonLd data={organisationJsonLd()} />
        <SiteHeader nav={nav} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
        <ScrollCraftRoot />
      </body>
    </html>
  );
}
