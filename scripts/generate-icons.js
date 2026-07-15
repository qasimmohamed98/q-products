import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePNG } from './lib/png.js';
import { PixelBuffer, drawQGlyphTwoTone } from './lib/canvas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ICONS_DIR = path.join(ROOT, 'public', 'icons');
const SPLASH_DIR = path.join(ROOT, 'public', 'splash');

// Matches the site's Ubiquiti-inspired palette (see src/styles/themes.css):
// flat white field, near-black ink ring, and a blue accent diagonal tail.
const NAVY = { r: 0xff, g: 0xff, b: 0xff }; // #FFFFFF — brand field
const LAVENDER = { r: 0x14, g: 0x17, b: 0x1a }; // #14171A — ring
const VIOLET = { r: 0x05, g: 0x59, b: 0xd6 }; // #0559D6 — tail / accent

const ICON_SIZES = [16, 32, 48, 72, 96, 128, 144, 152, 180, 192, 384, 512];
const MASKABLE_SIZES = [192, 512];

// Common iOS splash-screen resolutions (portrait), used for apple-touch-startup-image.
const SPLASH_SIZES = [
  { w: 640, h: 1136, name: 'iphone-se' },
  { w: 750, h: 1334, name: 'iphone-8' },
  { w: 1170, h: 2532, name: 'iphone-13' },
  { w: 1284, h: 2778, name: 'iphone-14-pro-max' },
  { w: 1536, h: 2048, name: 'ipad' },
];

function makeIcon(size) {
  const buf = new PixelBuffer(size, size);
  buf.fillSolid(NAVY);
  // Glyph radius kept within a 40%-of-size safe zone so the same asset works as maskable too.
  drawQGlyphTwoTone(buf, size / 2, size / 2, size * 0.28, LAVENDER, VIOLET);
  return encodePNG(size, size, buf.data);
}

function makeSplash(w, h) {
  const buf = new PixelBuffer(w, h);
  buf.fillSolid(NAVY);
  const glyphR = Math.min(w, h) * 0.14;
  drawQGlyphTwoTone(buf, w / 2, h / 2, glyphR, LAVENDER, VIOLET);
  return encodePNG(w, h, buf.data);
}

fs.mkdirSync(ICONS_DIR, { recursive: true });
fs.mkdirSync(SPLASH_DIR, { recursive: true });

for (const size of ICON_SIZES) {
  const png = makeIcon(size);
  fs.writeFileSync(path.join(ICONS_DIR, `icon-${size}x${size}.png`), png);
}
for (const size of MASKABLE_SIZES) {
  const png = makeIcon(size);
  fs.writeFileSync(path.join(ICONS_DIR, `maskable-${size}x${size}.png`), png);
}
fs.copyFileSync(path.join(ICONS_DIR, 'icon-180x180.png'), path.join(ICONS_DIR, 'apple-touch-icon.png'));
fs.copyFileSync(path.join(ICONS_DIR, 'icon-32x32.png'), path.join(ROOT, 'public', 'favicon.png'));

for (const { w, h, name } of SPLASH_SIZES) {
  const png = makeSplash(w, h);
  fs.writeFileSync(path.join(SPLASH_DIR, `${name}-${w}x${h}.png`), png);
}

console.log(`Generated ${ICON_SIZES.length} icons, ${MASKABLE_SIZES.length} maskable icons, ${SPLASH_SIZES.length} splash screens.`);
