import { getOrganisation } from "@/lib/content";
import { absoluteUrl, SITE } from "@/lib/site";

type Json = Record<string, unknown>;

export function JsonLd({ data }: { data: Json | Json[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with < escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organisationJsonLd(): Json {
  const org = getOrganisation();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: org.name,
    alternateName: [SITE.shortName, SITE.expansion],
    url: SITE.url,
    logo: absoluteUrl("/images/2019_09_logo-garts-1.webp"),
    description: SITE.description,
    email: org.contact.email,
    telephone: org.contact.phone,
    address: { "@type": "PostalAddress", postOfficeBoxNumber: org.contact.postal.match(/Box\s*(\d+)/i)?.[1] ?? org.contact.postal, addressLocality: "Nairobi", addressCountry: "KE" },
    areaServed: org.countries.map((c) => ({ "@type": "Country", name: c })),
    sameAs: Object.values(org.socials ?? {}).filter(Boolean),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}
