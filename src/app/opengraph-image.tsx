import { ImageResponse } from "next/og";
import { ogColors } from "@/lib/og-colors";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: ogColors.background,
          color: ogColors.foreground,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700, marginBottom: 24 }}>{site.name}</div>
        <div style={{ fontSize: 36, lineHeight: 1.3, maxWidth: 900 }}>{site.description}</div>
        <div style={{ display: "flex", marginTop: 48 }}>
          <div style={{ background: ogColors.primary, color: ogColors.primaryForeground, padding: "18px 36px", borderRadius: 24, fontSize: 32 }}>
            Draw in secret
          </div>
        </div>
      </div>
    ),
    size,
  );
}
