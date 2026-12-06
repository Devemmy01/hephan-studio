import { ImageResponse } from "next/og";
import { OG, OG_GRID, OG_LOCKUP_SRC, OG_SIZE, OG_SYMBOL_SRC } from "@/lib/og-brand";

export const alt = "Hephan, a product studio. We build our own products and bring your ideas to life: websites, web apps, and mobile apps.";
export const size = OG_SIZE;
export const contentType = "image/png";

const pillars = ["Websites", "Web apps", "Mobile apps"];

export default function RootOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: OG.forge,
          color: OG.ash,
          fontFamily: "Arial, sans-serif",
        }}
      >
        {/* blueprint grid */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            inset: 0,
            backgroundImage: OG_GRID,
            backgroundSize: "60px 60px",
          }}
        />
        {/* forge glow */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 900,
            height: 900,
            borderRadius: 999,
            right: -300,
            top: -380,
            background:
              "radial-gradient(circle, rgba(255,75,31,0.55) 0%, rgba(255,75,31,0.12) 45%, rgba(255,75,31,0) 70%)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 700,
            height: 700,
            borderRadius: 999,
            left: -320,
            bottom: -420,
            background:
              "radial-gradient(circle, rgba(255,176,59,0.18) 0%, rgba(255,176,59,0) 70%)",
          }}
        />
        {/* giant ghost mark */}
        {/* eslint-disable-next-line jsx-a11y/alt-text -- decorative */}
        <img
          src={OG_SYMBOL_SRC}
          width={560}
          height={560}
          style={{ position: "absolute", right: -70, bottom: -90, opacity: 0.1 }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "62px 76px",
            position: "relative",
          }}
        >
          {/* eslint-disable-next-line jsx-a11y/alt-text -- brand lockup */}
          <img src={OG_LOCKUP_SRC} width={206} height={90} />

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 118,
                lineHeight: 0.98,
                fontWeight: 700,
                letterSpacing: "-0.055em",
              }}
            >
              <div style={{ display: "flex" }}>Ideas become</div>
              <div style={{ display: "flex" }}>
                products<span style={{ color: OG.ember }}>.</span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                fontSize: 31,
                color: OG.steel,
              }}
            >
              A product studio. We build our own, and bring yours to life.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              {pillars.map((p) => (
                <div
                  key={p}
                  style={{
                    display: "flex",
                    padding: "11px 22px",
                    borderRadius: 999,
                    border: "1px solid rgba(242,237,229,0.2)",
                    background: "rgba(242,237,229,0.05)",
                    fontSize: 20,
                    fontWeight: 600,
                    letterSpacing: "0.04em",
                  }}
                >
                  {p}
                </div>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 22,
                color: OG.steel,
                letterSpacing: "0.06em",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: OG.ember,
                }}
              />
              hephanstudio.com
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
