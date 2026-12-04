/**
 * Plain, serialisable shapes passed from the server to the work index client
 * component. Nothing here imports the content layer, so the client bundle
 * never pulls in the JSON documents.
 */

export type FacetKey = "sector" | "capability" | "country" | "type";

export interface FacetOption {
  value: string;
  label: string;
}

export interface Facet {
  key: FacetKey;
  label: string;
  /** Label for the "no filter" option, e.g. "All sectors". */
  allLabel: string;
  options: FacetOption[];
}

export interface WorkItem {
  slug: string;
  title: string;
  summary: string;
  type: string;
  typeLabel: string;
  countries: string[];
  year: string | null;
  sectors: FacetOption[];
  capabilities: string[];
  /** keepTop: share of the height to keep when the photo has a watermarked bottom edge. */
  image: { src: string; alt: string; keepTop?: number } | null;
  /** Seed for the contour placeholder when a project has no image. */
  seed: number;
}
