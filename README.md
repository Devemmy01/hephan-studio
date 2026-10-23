# Hephan

Website for Hephan (say HEF-an), a product studio: software first, then the hardware that runs it.

## Brand

- Color tokens, radii and type helpers: [app/globals.css](app/globals.css) (light default, `html.dark` override) mapped in [tailwind.config.ts](tailwind.config.ts). Prefer the semantic classes (`bg-bg`, `bg-surface`, `text-fg`, `text-muted`, `border-border`, `text-accent-text`) over raw hex.
- Fonts: Sora (display), Instrument Sans (body), JetBrains Mono (labels), loaded in [app/layout.tsx](app/layout.tsx).
- Logo: [components/Logo.tsx](components/Logo.tsx). SVG lockups and symbols live in `public/brand/`.
- Shared UI: [components/ui/](components/ui/) (Button, Card, SectionHeader, FeatureCard, Step, WorkCard).
- Favicons, app icons and `og-image.png` are generated from the brand SVGs: `npm run brand:assets`.

## Ads

- **Ad slots** — [components/ads/AdSlot.tsx](components/ads/AdSlot.tsx), config in [lib/ads/config.ts](lib/ads/config.ts). Any subtree wrapped in [`<NoAdsZone>`](lib/ads/no-ads-zone.tsx) never renders an ad.

### Setup

Copy `.env.example` to `.env.local` and fill in the values — every var is commented. Ad slots need nothing until you paste in real network tag templates.

### Tests

```bash
npm test
```

Uses Node's built-in test runner (`node:test`). Covers Paystack webhook signature verification.

### Known data that needs your input before launch

- **Ad network tags** — `NEXT_PUBLIC_ADSTERRA_TAG_TEMPLATE` / `NEXT_PUBLIC_MONETAG_TAG_TEMPLATE` / `NEXT_PUBLIC_AD_SCRIPT_ORIGINS` are blank until you paste in real values from each network's dashboard; slots render an empty reserved box until then.
