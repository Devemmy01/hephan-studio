import { ImageResponse } from "next/og";

export const alt =
  "Hephan Academy personalized learning paths across technology, business, design, and creative skills";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SYMBOL_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g fill="none" stroke="#F2EDE5" stroke-width="18"><path d="M30 104V24"/><path d="M30 76H44L56 64H90"/><path d="M90 104V36"/></g><circle cx="30" cy="18" r="12" fill="#F2EDE5"/><circle cx="90" cy="25" r="10.5" fill="none" stroke="#FF4B1F" stroke-width="9"/></svg>',
)}`;

const learningAreas = ["Technology", "Business", "Design", "Creative skills"];

export default function AcademyOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#100F0E",
          color: "#F2EDE5",
          fontFamily: "Arial, sans-serif",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 999,
            right: -110,
            top: -180,
            background:
              "radial-gradient(circle, rgba(255, 75, 31, 0.45) 0%, rgba(255, 75, 31, 0) 70%)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 460,
            height: 460,
            borderRadius: 999,
            right: 120,
            bottom: -300,
            background:
              "radial-gradient(circle, rgba(255, 176, 59, 0.18) 0%, rgba(255, 176, 59, 0) 72%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#8B8F96",
            }}
          >
            {/* eslint-disable-next-line jsx-a11y/alt-text -- decorative logo in a generated image */}
            <img src={SYMBOL_SRC} width={44} height={44} />
            Hephan Academy
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "flex",
                maxWidth: 900,
                fontSize: 70,
                lineHeight: 1.02,
                fontWeight: 700,
                letterSpacing: "-0.045em",
              }}
            >
              Learn what matters to you.
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 850,
                fontSize: 27,
                lineHeight: 1.35,
                color: "#8B8F96",
              }}
            >
              Personalized AI learning paths with guided lessons, active practice,
              and proof of progress.
            </div>
          </div>

          <div style={{ display: "flex", gap: 13, alignItems: "center" }}>
            {learningAreas.map((area) => (
              <div
                key={area}
                style={{
                  display: "flex",
                  padding: "12px 18px",
                  border: "1px solid rgba(242, 237, 229, 0.18)",
                  borderRadius: 999,
                  background: "rgba(242, 237, 229, 0.05)",
                  color: "#F2EDE5",
                  fontSize: 18,
                }}
              >
                {area}
              </div>
            ))}
            <div style={{ display: "flex", color: "#8B8F96", fontSize: 18 }}>
              + more
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
