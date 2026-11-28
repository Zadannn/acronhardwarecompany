import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c2128", color: "white", padding: 72 }}>
        <div style={{ width: 96, height: 6, background: "#d4141c" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>{site.name}</div>
          <div style={{ fontSize: 34, color: "#c9cdd2" }}>Glass Hardware · Slim Aluminium Profiles · Glass Railing Profiles</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#8e959e" }}>
          <span>acronhardwarecompany.com</span>
          <span>SS 304 · Delhi, India</span>
        </div>
      </div>
    ),
    size,
  );
}
