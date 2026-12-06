// Regenerates the Hephan favicons, app icons and default OG image in /public
// from the brand SVGs in /public/brand. Run with: npm run brand:assets
// Needs network access once, to fetch the TTF fonts the OG renderer uses.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import React from "react";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const pub = (file) => path.join(root, "public", file);

const FORGE = "#100F0E";
const ASH = "#F2EDE5";
const EMBER = "#FF4B1F";
const STEEL = "#8B8F96";

// Trace symbol drawn in a 120x120 box.
const symbol = ({ ink, ring }) =>
  `<g fill="none" stroke="${ink}" stroke-width="18"><path d="M30 104V24"/><path d="M30 76H44L56 64H90"/><path d="M90 104V36"/></g>` +
  `<circle cx="30" cy="18" r="12" fill="${ink}"/>` +
  `<circle cx="90" cy="25" r="10.5" fill="none" stroke="${ring}" stroke-width="9"/>`;

// pad = space around the 120 box; radius = corner radius of the tile.
const tile = ({ bg, ink, ring, pad, radius = 0 }) => {
  const size = 120 + pad * 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${size} ${size}" width="${size}" height="${size}">` +
      `<rect x="${-pad}" y="${-pad}" width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` +
      symbol({ ink, ring }) +
      `</svg>`,
  );
};

const png = (svg, size) => sharp(svg, { density: 600 }).resize(size, size).png().toBuffer();

// ICO container holding PNG frames (supported by every current browser).
function ico(frames) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  const entries = [];
  let offset = 6 + frames.length * 16;
  for (const { size, data } of frames) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...frames.map((f) => f.data)]);
}

async function googleFont(family, weight) {
  // Without a browser user agent Google Fonts serves one full (unsubset) TTF,
  // which is what the OG renderer needs.
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\)/)?.[1];
  if (!url) throw new Error(`No font URL for ${family} ${weight}`);
  return fetch(url).then((r) => r.arrayBuffer());
}

async function icons() {
  const favicon = tile({ bg: FORGE, ink: ASH, ring: EMBER, pad: 14, radius: 32 });
  await writeFile(pub("favicon.svg"), favicon);
  const [f16, f32, f48] = await Promise.all([png(favicon, 16), png(favicon, 32), png(favicon, 48)]);
  await writeFile(pub("favicon-16x16.png"), f16);
  await writeFile(pub("favicon-32x32.png"), f32);
  await writeFile(pub("favicon.ico"), ico([{ size: 16, data: f16 }, { size: 32, data: f32 }, { size: 48, data: f48 }]));

  // iOS rounds the corners itself, so the tile stays square.
  const apple = tile({ bg: EMBER, ink: FORGE, ring: ASH, pad: 30 });
  await writeFile(pub("apple-touch-icon.png"), await png(apple, 180));

  // Maskable: the symbol sits inside the 80% safe zone.
  const android = tile({ bg: FORGE, ink: ASH, ring: EMBER, pad: 40 });
  await writeFile(pub("android-chrome-192x192.png"), await png(android, 192));
  await writeFile(pub("android-chrome-512x512.png"), await png(android, 512));
}

await icons();
console.log("Brand assets written to /public");
