// Renders the app icons into public/icons and app/ (run once; the PNGs are committed).
//   npx tsx scripts/make-icons.tsx
// Uses sharp, which Next.js already installs.
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { BookOpen } from "lucide-react";
import sharp from "sharp";

const BG = "#171717";
const glyph = renderToStaticMarkup(<BookOpen color="#ffffff" strokeWidth={1.75} />)
  // keep only the inner shapes of lucide's 24x24 svg
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>$/, "");

/** `scale` = share of the canvas the glyph fills (smaller for maskable icons, which get cropped to a circle). */
function svg(size: number, scale: number, rounded: boolean) {
  const g = size * scale;
  const offset = (size - g) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${rounded ? size * 0.22 : 0}" fill="${BG}"/>
  <svg x="${offset}" y="${offset}" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg>
</svg>`;
}

const out: [string, number, number, boolean][] = [
  ["public/icons/icon-192.png", 192, 0.58, false],
  ["public/icons/icon-512.png", 512, 0.58, false],
  ["public/icons/icon-maskable-512.png", 512, 0.46, false],
  ["app/apple-icon.png", 180, 0.58, false], // iOS adds its own rounded corners
  ["app/icon.png", 64, 0.64, true], // browser tab
];

async function main() {
  for (const [file, size, scale, rounded] of out) {
    await sharp(Buffer.from(svg(size, scale, rounded))).png().toFile(file);
    console.log("wrote", file);
  }
  fs.writeFileSync("public/icons/icon.svg", svg(512, 0.58, true));
  console.log("wrote public/icons/icon.svg");
}

main();
