import './styles/base.css';
import './styles/themes.css';
import './styles/animations.css';
import './styles/rtl.css';

import { initI18n, t } from './core/i18n.js';
import { initPWA } from './core/pwa.js';
import { initRouter, registerRoute, registerNotFound } from './core/router.js';
import { initPrefetch } from './core/prefetch.js';
import { mountInstallBanner } from './components/installBanner.js';
import { el, mount } from './utils/dom.js';
import { Header, hydrateHeader } from './components/header.js';
import { Footer } from './components/footer.js';

async function bootstrap() {
  await initI18n();
  initPWA();

  const app = document.getElementById('app');

  // Prerendered routes (see scripts/prerender.js) already ship a full
  // app-shell/header/footer/#main-content in the static HTML. Rebuilding
  // that whole shell from scratch on every load — instead of reusing it —
  // makes the browser register the footer as removed-then-reinserted,
  // which shows up as a real Cumulative Layout Shift. So: reuse the
  // existing shell when present, and only let the router replace the
  // content *inside* #main-content (a sibling swap that doesn't move the
  // footer at all).
  const existingShell = app.querySelector('.app-shell');
  const existingContent = document.getElementById('main-content');
  let content;

  if (existingShell && existingContent) {
    content = existingContent;
    content.setAttribute('tabindex', '-1');
    const headerEl = existingShell.querySelector('.site-header');
    if (headerEl) hydrateHeader(headerEl);
  } else {
    const layout = el('div', { class: 'app-shell' });
    content = el('main', { id: 'main-content', class: 'app-content', tabindex: '-1' });
    const skipLink = el('a', { href: '#main-content', class: 'skip-link' }, t('actions.skip_to_content'));
    mount(app, layout);
    layout.append(skipLink, Header(), content, Footer());
  }

  // Route handlers use dynamic import() so each page's JS chunk is only
  // fetched when actually needed (see core/prefetch.js for hover warming).
  registerRoute('/', async (ctx) => {
    const { HomePage } = await import('./pages/home.js');
    return HomePage({ root: content, ...ctx });
  });
  registerRoute('/products', async (ctx) => {
    const { ProductsPage } = await import('./pages/products.js');
    return ProductsPage({ root: content, ...ctx });
  });
  registerRoute('/category/:category', async (ctx) => {
    const { CategoryPage } = await import('./pages/category.js');
    return CategoryPage({ root: content, ...ctx });
  });
  registerRoute('/product/:slug', async (ctx) => {
    const { ProductPage } = await import('./pages/product.js');
    return ProductPage({ root: content, ...ctx });
  });
  registerRoute('/about', async (ctx) => {
    const { AboutPage } = await import('./pages/about.js');
    return AboutPage({ root: content, ...ctx });
  });
  registerRoute('/contact', async (ctx) => {
    const { ContactPage } = await import('./pages/contact.js');
    return ContactPage({ root: content, ...ctx });
  });
  registerRoute('/support', async (ctx) => {
    const { SupportPage } = await import('./pages/support.js');
    return SupportPage({ root: content, ...ctx });
  });
  registerRoute('/faq', async (ctx) => {
    const { FaqPage } = await import('./pages/faq.js');
    return FaqPage({ root: content, ...ctx });
  });
  registerRoute('/changelog', async (ctx) => {
    const { ChangelogPage } = await import('./pages/changelog.js');
    return ChangelogPage({ root: content, ...ctx });
  });
  registerRoute('/privacy', async (ctx) => {
    const { LegalPage } = await import('./pages/legal.js');
    return LegalPage({ root: content, kind: 'privacy', ...ctx });
  });
  registerRoute('/terms', async (ctx) => {
    const { LegalPage } = await import('./pages/legal.js');
    return LegalPage({ root: content, kind: 'terms', ...ctx });
  });
  // Not linked from nav/footer, not prerendered (scripts/prerender.js), not in
  // the sitemap (scripts/generate-sitemap.js) — reachable only by direct URL.
  registerRoute('/admin', async (ctx) => {
    const { AdminPage } = await import('./pages/admin.js');
    return AdminPage({ root: content, ...ctx });
  });
  registerNotFound(async () => {
    const { NotFoundPage } = await import('./pages/notFound.js');
    return NotFoundPage({ root: content });
  });

  initRouter();
  initPrefetch();
  mountInstallBanner();

  document.getElementById('app-loader')?.remove();
}

bootstrap();
