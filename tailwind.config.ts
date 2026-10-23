import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ─── Hephan semantic tokens (values in app/globals.css, flip per theme) ───
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        band: "var(--band)",
        fg: "var(--fg)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        "accent-text": "var(--accent-text)",
        "on-accent": "var(--on-accent)",
        // ─── Hephan raw palette (fixed in both themes) ───
        forge: "#100F0E",
        coal: "#1A1816",
        graphite: "#26231F",
        ash: "#F2EDE5",
        paper: "#FAF8F4",
        bone: "#E4DDD1",
        ember: { DEFAULT: "#FF4B1F", deep: "#C0300B" },
        molten: "#FFB03B",
        steel: { DEFAULT: "#8B8F96", deep: "#58534B" },
        signal: { DEFAULT: "#4FD8C4", deep: "#086F63" },
        // Legacy light theme palette (DEFAULT is the Hephan token)
        bg: {
          DEFAULT: "var(--bg)",
          light: "#FFFFFF",
          50: "#F9F9F9",
          100: "#F3F3F3",
          200: "#EBEBEB",
        },
        text: {
          primary: "#0D0D0D",
          secondary: "#525252",
          tertiary: "#808080",
        },
        // Dark theme palette
        dark: {
          bg: "#0D0D0D",
          50: "#1A1A1A",
          100: "#262626",
          200: "#333333",
        },
        // Accent color (brand)
        sage: {
          DEFAULT: "#7C6CF6",
          light: "#A99EF9",
          dark: "#5E4EE0",
        },
        // Borders & dividers
        border: {
          DEFAULT: "var(--border)",
          light: "#E8E8E8",
          dark: "#2D2D2D",
        },
      },
      fontFamily: {
        sans: ["var(--font-instrument)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      // Every whole-number opacity step (e.g. bg-coal/96, text-white/58).
      // Tailwind's default scale only has multiples of 5, so in-between
      // modifiers used across the Academy app were silently dropped.
      opacity: Object.fromEntries(
        Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)]),
      ),
      letterSpacing: {
        display: "-0.03em",
        label: "0.08em",
      },
      // Hephan site radii. Named (not sm/md/lg/xl) so existing rounded-* classes keep their sizes.
      borderRadius: {
        chip: "10px",
        control: "16px",
        card: "24px",
        stage: "32px",
      },
      // Hephan type scale: [size, line-height]. Mobile variants are the *-sm keys.
      fontSize: {
        "display-xl": ["88px", { lineHeight: "92px", letterSpacing: "-0.03em" }],
        "display-lg": ["64px", { lineHeight: "68px", letterSpacing: "-0.03em" }],
        "display-sm": ["44px", { lineHeight: "48px", letterSpacing: "-0.03em" }],
        h2: ["48px", { lineHeight: "54px", letterSpacing: "-0.03em" }],
        "h2-sm": ["32px", { lineHeight: "38px", letterSpacing: "-0.03em" }],
        h3: ["28px", { lineHeight: "34px", letterSpacing: "-0.02em" }],
        "body-lg": ["21px", { lineHeight: "32px" }],
        body: ["17px", { lineHeight: "27px" }],
        "body-sm": ["14px", { lineHeight: "22px" }],
        label: ["12px", { lineHeight: "16px", letterSpacing: "0.08em" }],
      },
      spacing: {
        "section": "clamp(5rem, 10vw, 9rem)",
      },
      boxShadow: {
        soft: "0 2px 20px rgba(31,31,31,0.06)",
        "soft-md": "0 4px 30px rgba(31,31,31,0.08)",
        "soft-lg": "0 8px 50px rgba(31,31,31,0.1)",
        card: "0 2px 16px rgba(31,31,31,0.05), 0 1px 4px rgba(31,31,31,0.04)",
        "card-hover": "0 12px 48px rgba(31,31,31,0.09), 0 3px 10px rgba(31,31,31,0.05)",
        "violet-glow": "0 0 24px rgba(124,108,246,0.18)",
        "violet-glow-lg": "0 0 48px rgba(124,108,246,0.22)",
        "violet-glow-btn": "0 4px 20px rgba(124,108,246,0.24)",
        "ember-glow": "0 0 120px 20px rgba(255,75,31,0.28)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "noise": "url('/noise.svg')",
      },
      transitionDuration: {
        "400": "400ms",
        "600": "600ms",
        "700": "700ms",
      },
      animation: {
        "fade-up":  "fadeUp 0.6s ease-out forwards",
        "fade-in":  "fadeIn 0.5s ease-out forwards",
        "slide-in": "slideIn 0.5s ease-out forwards",
        "marquee":  "marquee 28s linear infinite",
        "float-y":  "floatY 5s ease-in-out infinite",
        "pulse-glow": "pulseGlow 4s ease-in-out infinite",
        "ember-drift": "emberDrift 18s ease-in-out infinite alternate",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%":   { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        marquee: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        floatY: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        emberDrift: {
          "0%":   { transform: "translate3d(-4%, 0, 0) scale(1)" },
          "100%": { transform: "translate3d(4%, -3%, 0) scale(1.08)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.5" },
          "50%":      { opacity: "1" },
        },
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "in-expo": "cubic-bezier(0.7, 0, 0.84, 0)",
      },
    },
  },
  plugins: [
    typography,
  ],
};

export default config;
