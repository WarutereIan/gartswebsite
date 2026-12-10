import type { Metadata, Viewport } from "next";
import { Source_Serif_4, Libre_Franklin } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollCraftRoot } from "@/components/motion/ScrollCraftRoot";
import { AdaptiveAlignment } from "@/components/layout/AdaptiveAlignment";
import { JsonLd, organisationJsonLd } from "@/components/seo/JsonLd";
import { getCapabilities, getSectors, getSolutions } from "@/lib/content";
import { SITE } from "@/lib/site";
import { TWITTER_SITE } from "@/lib/seo";

// Source Serif 4 for headings and ledes; Libre Franklin, the gothic of the logo's tagline, for text.
// The opsz axis gives large headings the finer display cut; without it every size uses the text cut.
const display = Source_Serif_4({ subsets: ["latin"], weight: "variable", axes: ["opsz"], variable: "--font-source-serif", display: "swap" });
const text = Libre_Franklin({ subsets: ["latin"], weight: "variable", variable: "--font-libre-franklin", display: "swap" });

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
  themeColor: "#f5f7fa",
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
        <AdaptiveAlignment />
      </body>
    </html>
  );
}
