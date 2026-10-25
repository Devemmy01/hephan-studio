import clsx from "clsx";

export type AstraExpression = "happy" | "thinking" | "focused" | "celebrating";

type AstraMascotProps = {
  expression?: AstraExpression;
  className?: string;
  label?: string;
  /** Kept for API compatibility with the old raster mascot; the SVG needs no preloading. */
  priority?: boolean;
};

// Astra, the Hephan Academy tutor: a small workshop bot drawn in SVG.
// Outline uses currentColor (forge in light, ash in dark); the body fill
// follows --astra-body. The ember ring on the antenna and chest echoes the logo.
const EMBER = "#FF4B1F";
const SCREEN = "#100F0E";
const FACE = "#F2EDE5";

function Face({ expression }: { expression: AstraExpression }) {
  switch (expression) {
    case "celebrating":
      return (
        <>
          <path d="M74 92 L83 84 L92 92" stroke={FACE} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M108 92 L117 84 L126 92" stroke={FACE} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 103 Q100 118 114 103 Z" fill={EMBER} />
        </>
      );
    case "thinking":
      return (
        <>
          <rect x="82" y="76" width="13" height="16" rx="6.5" fill={FACE} />
          <rect x="114" y="76" width="13" height="16" rx="6.5" fill={FACE} />
          <path d="M94 108 H108" stroke={EMBER} strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "focused":
      return (
        <>
          <rect x="72" y="86" width="20" height="8" rx="4" fill={FACE} />
          <rect x="108" y="86" width="20" height="8" rx="4" fill={FACE} />
          <path d="M92 108 Q100 112 108 108" stroke={EMBER} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          <rect x="76" y="80" width="14" height="18" rx="7" fill={FACE} />
          <rect x="110" y="80" width="14" height="18" rx="7" fill={FACE} />
          <path d="M88 106 Q100 114 112 106" stroke={EMBER} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      );
  }
}

function Arms({ expression }: { expression: AstraExpression }) {
  const hand = (cx: number, cy: number) => (
    <circle cx={cx} cy={cy} r="9" fill="var(--astra-body)" stroke="currentColor" strokeWidth="5" />
  );
  switch (expression) {
    case "celebrating":
      return (
        <>
          <path d="M64 158 L40 126" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <path d="M136 158 L160 126" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          {hand(38, 122)}
          {hand(162, 122)}
        </>
      );
    case "thinking":
      // Right hand raised to the chin.
      return (
        <>
          <path d="M64 160 L48 184" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <path d="M136 160 L150 150 L132 142" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          {hand(46, 188)}
          {hand(128, 140)}
        </>
      );
    case "focused":
      return (
        <>
          <path d="M64 160 L48 184" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <path d="M136 160 L152 184" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          {hand(46, 188)}
          {hand(154, 188)}
        </>
      );
    default:
      // Waving with the right hand.
      return (
        <>
          <path d="M64 158 L46 182" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          <path d="M136 158 L158 132" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          {hand(44, 186)}
          {hand(160, 128)}
        </>
      );
  }
}

export default function AstraMascot({
  expression = "happy",
  className,
  label = "Astra, Hephan Academy learning assistant",
}: AstraMascotProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={clsx(
        "relative block text-forge [--astra-body:#F2EDE5] dark:text-ash dark:[--astra-body:#26231F]",
        className,
      )}
    >
      <svg viewBox="0 0 200 230" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" focusable="false">
        <ellipse cx="100" cy="220" rx="46" ry="6" fill="currentColor" opacity=".12" />
        <path d="M100 44 V24" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        <circle cx="100" cy="17" r="9" fill="none" stroke={EMBER} strokeWidth="6" />
        <Arms expression={expression} />
        <rect x="80" y="196" width="14" height="20" rx="7" fill="currentColor" />
        <rect x="106" y="196" width="14" height="20" rx="7" fill="currentColor" />
        <rect x="60" y="138" width="80" height="64" rx="24" fill="var(--astra-body)" stroke="currentColor" strokeWidth="6" />
        <circle cx="100" cy="168" r="8" fill="none" stroke={EMBER} strokeWidth="5" />
        <rect x="38" y="44" width="124" height="98" rx="36" fill="var(--astra-body)" stroke="currentColor" strokeWidth="6" />
        <rect x="56" y="62" width="88" height="62" rx="24" fill={SCREEN} />
        <Face expression={expression} />
      </svg>
    </span>
  );
}
