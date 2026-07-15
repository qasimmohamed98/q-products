import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/products.json'), 'utf8'));

function svgPlaceholder({ label, icon, color }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <text x="480" y="260" font-size="140" text-anchor="middle" dominant-baseline="middle">${icon}</text>
  <text x="480" y="400" font-size="32" font-family="system-ui,sans-serif" fill="#ffffffcc" text-anchor="middle">${label}</text>
</svg>`;
}

for (const product of products) {
  const dir = path.join(ROOT, 'public', 'products', product.slug);
  fs.mkdirSync(dir, { recursive: true });
  const media = [...(product.gallery || []), ...(product.screenshots || [])];
  for (const item of media) {
    const filename = path.basename(item.src);
    const label = item.alt?.en || product.name.en;
    fs.writeFileSync(path.join(dir, filename), svgPlaceholder({ label, icon: product.icon, color: product.color }));
  }
}

console.log(`Generated placeholder media for ${products.length} products.`);
