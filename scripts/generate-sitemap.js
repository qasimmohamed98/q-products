import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../src/data/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://qasimmohamed98.github.io/q-products';

const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/products.json'), 'utf8'));

const urls = [
  { loc: `${SITE_URL}/`, changefreq: 'daily', priority: '1.0' },
  { loc: `${SITE_URL}/products`, changefreq: 'daily', priority: '0.9' },
  ...CATEGORIES.map((c) => ({ loc: `${SITE_URL}/category/${c}`, changefreq: 'daily', priority: '0.7' })),
  ...products.map((p) => ({
    loc: `${SITE_URL}/product/${p.slug}`,
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: p.updatedDate,
  })),
  { loc: `${SITE_URL}/changelog`, changefreq: 'weekly', priority: '0.6' },
  { loc: `${SITE_URL}/support`, changefreq: 'monthly', priority: '0.5' },
  { loc: `${SITE_URL}/faq`, changefreq: 'monthly', priority: '0.5' },
  { loc: `${SITE_URL}/about`, changefreq: 'monthly', priority: '0.4' },
  { loc: `${SITE_URL}/contact`, changefreq: 'monthly', priority: '0.4' },
  { loc: `${SITE_URL}/privacy`, changefreq: 'yearly', priority: '0.2' },
  { loc: `${SITE_URL}/terms`, changefreq: 'yearly', priority: '0.2' },
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(ROOT, 'public', 'sitemap.xml'), xml);
console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
