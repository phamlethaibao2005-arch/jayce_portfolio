import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const GRADIENT_FROM = "#4c5fd5";
const GRADIENT_TO = "#9147d1";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${GRADIENT_FROM} 0%, ${GRADIENT_TO} 100%)`,
          color: "white",
          fontSize: 96,
          fontWeight: 700,
        }}
      >
        {profile.alias.charAt(0)}
      </div>
    ),
    size
  );
}
