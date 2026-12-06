import { ImageResponse } from "next/og";
import { OG, OG_GRID, OG_SIZE, OG_SYMBOL_SRC } from "@/lib/og-brand";

export const alt =
  "Hephan Academy: free, gamified courses with an AI tutor, projects, and earned certificates";
export const size = OG_SIZE;
export const contentType = "image/png";

const languages = [
  { label: "Python", color: "#3776AB", fg: "#FFFFFF" },
  { label: "JavaScript", color: "#F7DF1E", fg: "#100F0E" },
  { label: "TypeScript", color: "#3178C6", fg: "#FFFFFF" },
];

const code: Array<Array<[string, string]>> = [
  [["#6F7782", "# what grade is 84?"]],
  [["#E7E1D6", "score"], ["#A9A49B", " = "], ["#FFB03B", "84"]],
  [["#FF6A43", "if"], ["#E7E1D6", " score "], ["#A9A49B", ">= "], ["#FFB03B", "90"], ["#A9A49B", ":"]],
  [["#A9A49B", "    "], ["#7FDCF0", "print"], ["#A9A49B", "("], ["#4FD8C4", '"A"'], ["#A9A49B", ")"]],
  [["#FF6A43", "elif"], ["#E7E1D6", " score "], ["#A9A49B", ">= "], ["#FFB03B", "80"], ["#A9A49B", ":"]],
  [["#A9A49B", "    "], ["#7FDCF0", "print"], ["#A9A49B", "("], ["#4FD8C4", '"B"'], ["#A9A49B", ")"]],
];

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
          background: OG.forge,
          color: OG.ash,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            inset: 0,
            backgroundImage: OG_GRID,
            backgroundSize: "60px 60px",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 820,
            height: 820,
            borderRadius: 999,
            right: -180,
            top: -120,
            background:
              "radial-gradient(circle, rgba(255,75,31,0.5) 0%, rgba(255,75,31,0.1) 48%, rgba(255,75,31,0) 70%)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 999,
            left: -200,
            bottom: -300,
            background:
              "radial-gradient(circle, rgba(79,216,196,0.16) 0%, rgba(79,216,196,0) 70%)",
          }}
        />

        {/* left: message */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 650,
            height: "100%",
            padding: "62px 0 62px 72px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- decorative */}
            <img src={OG_SYMBOL_SRC} width={54} height={54} />
            <div
              style={{
                display: "flex",
                fontSize: 23,
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: OG.steel,
              }}
            >
              Hephan Academy
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                fontSize: 82,
                lineHeight: 1,
                fontWeight: 700,
                letterSpacing: "-0.05em",
              }}
            >
              Learn to build, one course&nbsp;
              <span style={{ color: OG.ember }}>at a time.</span>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 26,
                fontSize: 28,
                lineHeight: 1.35,
                color: OG.steel,
              }}
            >
              Free, gamified courses with an AI tutor and earned certificates.
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {languages.map((l) => (
              <div
                key={l.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: "1px solid rgba(242,237,229,0.2)",
                  background: "rgba(242,237,229,0.05)",
                  fontSize: 19,
                  fontWeight: 600,
                }}
              >
                <div style={{ display: "flex", width: 14, height: 14, borderRadius: 4, background: l.color }} />
                {l.label}
              </div>
            ))}
            <div style={{ display: "flex", fontSize: 19, color: OG.steel, whiteSpace: "nowrap" }}>+ more</div>
          </div>
        </div>

        {/* right: lesson workbench */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 58,
            top: 118,
            width: 440,
            transform: "rotate(3deg)",
            flexDirection: "column",
            borderRadius: 28,
            border: "1px solid rgba(242,237,229,0.16)",
            background: "#14120F",
            boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 22px",
              borderBottom: "1px solid rgba(242,237,229,0.1)",
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ display: "flex", width: 12, height: 12, borderRadius: 99, background: "#FF5F57" }} />
              <div style={{ display: "flex", width: 12, height: 12, borderRadius: 99, background: "#FEBC2E" }} />
              <div style={{ display: "flex", width: 12, height: 12, borderRadius: 99, background: "#28C840" }} />
            </div>
            <div style={{ display: "flex", fontSize: 15, color: "#A9A49B", fontFamily: "monospace" }}>
              decisions.py
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "20px 24px", gap: 6 }}>
            {code.map((line, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  fontSize: 21,
                  fontFamily: "monospace",
                  whiteSpace: "pre",
                  padding: "2px 8px",
                  borderRadius: 6,
                  background: i >= 4 ? "rgba(255,75,31,0.12)" : "transparent",
                }}
              >
                {line.map(([c, t], j) => (
                  <span key={j} style={{ color: c }}>
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 24px",
              background: "rgba(0,0,0,0.35)",
              borderTop: "1px solid rgba(242,237,229,0.1)",
              fontFamily: "monospace",
              fontSize: 18,
            }}
          >
            <div style={{ display: "flex", color: OG.signal }}>Output: B</div>
            <div
              style={{
                display: "flex",
                padding: "4px 12px",
                borderRadius: 99,
                background: "rgba(40,200,64,0.16)",
                color: "#5BE07A",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.12em",
              }}
            >
              PASSED
            </div>
          </div>
        </div>

        {/* floating chips */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 500,
            top: 70,
            alignItems: "center",
            gap: 12,
            padding: "12px 20px",
            borderRadius: 20,
            background: OG.ash,
            color: OG.forge,
            boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            transform: "rotate(-4deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 38,
              height: 38,
              borderRadius: 12,
              background: OG.molten,
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            XP
          </div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700 }}>+40 XP</div>
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 70,
            bottom: 70,
            alignItems: "center",
            gap: 12,
            padding: "14px 22px",
            borderRadius: 20,
            background: OG.ember,
            color: OG.forge,
            boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            transform: "rotate(-3deg)",
          }}
        >
          <div style={{ display: "flex", fontSize: 28 }}>🔥</div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 800 }}>7 day streak</div>
        </div>
      </div>
    ),
    size,
  );
}
