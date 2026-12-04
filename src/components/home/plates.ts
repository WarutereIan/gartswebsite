/** The homepage plates, in page order. Titles feed the plate legend. */
export const PLATES = [
  { id: "cover", title: "Cover" },
  { id: "footprint", title: "Footprint" },
  { id: "capabilities", title: "Capabilities" },
  { id: "solutions", title: "Solutions" },
  { id: "sectors", title: "Sectors" },
  { id: "selected-work", title: "Selected work" },
  { id: "approach", title: "Approach" },
  { id: "insights-people", title: "Insights and people" },
  { id: "enquiry", title: "Enquiry" },
] as const;

export type PlateId = (typeof PLATES)[number]["id"];

/** First sentence of a paragraph, for teasers that must not paraphrase. */
export function firstSentence(text: string | undefined, max = 220): string {
  if (!text) return "";
  const m = text.match(/^(.+?[.!?])(\s|$)/);
  const s = (m ? m[1] : text).trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
}
