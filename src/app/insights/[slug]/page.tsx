import type { Metadata } from "next";
import { clip, share } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getInsight, getInsights, getProjectsByUrls, resolveImages } from "@/lib/content";
import { ENQUIRY_INTENTS } from "@/lib/site";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { InsightBody, InsightEmbed, InsightFigure, InsightHero, InsightProjects, MoreInsights } from "@/components/insights/InsightDetail";
import { KIND_LABEL, getRelatedInsights, insightJsonLd, liveEmbedUrl } from "@/components/insights/data";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getInsights().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) return {};
  const path = `/insights/${insight.slug}`;
  const [image] = resolveImages(insight.images);
  return {
    title: metaTitle(insight.metaTitle ?? insight.title, KIND_LABEL[insight.kind].toLowerCase()),
    description: insight.metaDescription ?? clip(insight.summary),
    alternates: { canonical: path },
    ...share(
      {
        type: "article",
        title: `${insight.title} | GARTS Africa`,
        description: insight.summary,
        url: path,
        ...(insight.date ? { publishedTime: insight.date } : {}),
      },
      image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : null,
    ),
  };
}

/** "Title (map)", unless the title already names its kind or ends in brackets. */
function metaTitle(title: string, kind: string) {
  if (new RegExp(`\\b${kind.replace(/y$/, "")}`, "i").test(title)) return title;
  return title.endsWith(")") ? `${title}, ${kind}` : `${title} (${kind})`;
}

const JOIN = ENQUIRY_INTENTS.find((i) => i.value === "careers")!;

export default async function InsightPage({ params }: { params: Params }) {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) notFound();

  const [lead, ...more] = resolveImages(insight.images);
  const projects = getProjectsByUrls(insight.relatedProjectUrls);
  const related = getRelatedInsights(insight, 3);
  const opportunity = insight.kind === "opportunity";

  // Grounds alternate after the body, with hard cuts: sunken, paper, sunken.
  const after = [liveEmbedUrl(insight) ? "embed" : null, projects.length ? "projects" : null, related.length ? "more" : null].filter(Boolean);
  const ground = (key: string) => (after.indexOf(key) % 2 === 0 ? "sunken" : "paper");

  return (
    <article>
      <InsightHero insight={insight} />
      {lead ? <InsightFigure insight={insight} image={lead} /> : null}
      <InsightBody
        insight={insight}
        more={more}
        actions={
          opportunity ? (
            <>
              <ButtonLink href="/contact?intent=careers">{JOIN.label}</ButtonLink>
              <ButtonLink href="/careers" variant="secondary">
                Careers and opportunities
              </ButtonLink>
            </>
          ) : undefined
        }
      />
      <InsightEmbed insight={insight} ground={ground("embed")} />
      <InsightProjects projects={projects} ground={ground("projects")} />
      <MoreInsights insights={related} ground={ground("more")} />
      {opportunity ? (
        <EnquiryBand title="Want to work with GARTS on research, data or systems?" intents={["careers", "partner"]} context={insight.title} />
      ) : (
        <EnquiryBand context={insight.title} />
      )}
      <JsonLd data={insightJsonLd(insight)} />
    </article>
  );
}
