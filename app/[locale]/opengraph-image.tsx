import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Jayce (Phạm Lê Thái Bảo) — Software & AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex approximations of --gradient-from/--gradient-to (Satori can't read
// this app's CSS custom properties/oklch values — see plan's constraints).
const GRADIENT_FROM = "#4c5fd5";
const GRADIENT_TO = "#9147d1";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          background: "#0b0f1a",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 160,
            height: 160,
            borderRadius: 9999,
            alignItems: "center",
            justifyContent: "center",
            fontSize: 72,
            fontWeight: 700,
            background: `linear-gradient(135deg, ${GRADIENT_FROM} 0%, ${GRADIENT_TO} 100%)`,
          }}
        >
          {profile.alias.charAt(0)}
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700 }}>
          {profile.alias}
        </div>
        {/* English only — Satori's default font lacks full Vietnamese
            diacritic coverage and no custom .ttf is bundled here. */}
        <div style={{ display: "flex", fontSize: 32, color: "#a1a5c0" }}>
          {profile.roles.en.join(" · ")}
        </div>
      </div>
    ),
    size
  );
}
