import { ImageResponse } from "next/og";
import { contourPaths } from "@/components/ui/ContourField";
import { SITE } from "@/lib/site";

export const alt = "GARTS Africa: turning knowledge into action";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const paths = contourPaths(5, { width: 1000, height: 640, peaks: 3, rings: 9 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#123628", color: "#f1efe6", position: "relative", padding: 72, flexDirection: "column", justifyContent: "space-between" }}>
        <svg width="1200" height="630" viewBox="0 0 1000 640" style={{ position: "absolute", top: 0, left: 0, opacity: 0.22 }}>
          {paths.map((p, i) => (
            <path key={i} d={p.d} fill="none" stroke="#5aa2e6" strokeWidth={p.index ? 2 : 1} />
          ))}
        </svg>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, fontWeight: 700 }}>GARTS AFRICA</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1.02, maxWidth: 900 }}>{SITE.tagline}</div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#b9c7bc", maxWidth: 900 }}>Research, data intelligence and technology across Eastern Africa and the Horn.</div>
        </div>
        <div style={{ display: "flex", width: 140, height: 8, background: "#f0a530" }} />
      </div>
    ),
    size,
  );
}
