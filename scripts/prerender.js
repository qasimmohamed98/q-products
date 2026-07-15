/**
 * Post-build step: renders every route in a headless browser and writes the
 * resulting HTML (already containing the meta tags / JSON-LD injected by
 * src/core/seo.js) as a static file, so crawlers that don't execute JS still
 * get real content and correct <head> tags. The same JS bundle still loads
 * and re-renders on top, so interactivity is unaffected.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { CATEGORIES } from '../src/data/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4174;
const BASE_URL = `http://localhost:${PORT}`;
// Matches vite.config.js `base` — `vite preview` serves everything under this
// prefix, so navigation URLs need it even though dist/ output paths don't.
const SITE_BASE = '/q-products';

const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/products.json'), 'utf8'));

const routes = [
  // '.hero__title' (not '.category-grid') because the category teaser section only
  // renders once 2+ categories actually hold a product — it's absent otherwise.
  { path: '/', waitFor: '.hero__title' },
  { path: '/products', waitFor: '.product-grid' },
  // '.hero__title' (not '.product-grid') because some categories currently have zero
  // products — an empty grid collapses to a zero-size box that Playwright treats as hidden.
  ...CATEGORIES.map((c) => ({ path: `/category/${c}`, waitFor: '.hero__title' })),
  ...products.map((p) => ({ path: `/product/${p.slug}`, waitFor: '.product-hero' })),
  { path: '/changelog', waitFor: '.static-page__title' },
  { path: '/support', waitFor: '.static-page__title' },
  { path: '/faq', waitFor: '.static-page__title' },
  { path: '/about', waitFor: '.static-page__title' },
  { path: '/contact', waitFor: '.static-page__title' },
  { path: '/privacy', waitFor: '.static-page__title' },
  { path: '/terms', waitFor: '.static-page__title' },
];

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {
        /* not up yet */
      }
      if (Date.now() - start > timeoutMs) return reject(new Error('preview server did not start in time'));
      setTimeout(tick, 300);
    };
    tick();
  });
}

async function main() {
  const server = spawn(`npx vite preview --port ${PORT} --strictPort`, {
    cwd: ROOT,
    stdio: 'ignore',
    shell: true,
  });

  try {
    await waitForServer(BASE_URL + SITE_BASE + '/');

    const browser = await chromium.launch();
    // Force Arabic (the site's default/primary locale) so crawlable static
    // output matches siteConfig.defaultLocale instead of the headless
    // browser's own en-US default.
    const context = await browser.newContext({ locale: 'ar' });
    const page = await context.newPage();

    for (const route of routes) {
      await page.goto(BASE_URL + SITE_BASE + route.path, { waitUntil: 'networkidle' });
      await page.waitForSelector(route.waitFor, { timeout: 10000 });
      const html = await page.content();

      const outDir = route.path === '/' ? DIST : path.join(DIST, route.path.replace(/^\//, ''));
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), html);
    }

    await browser.close();
    console.log(`Prerendered ${routes.length} routes.`);
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
