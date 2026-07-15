/**
 * Warms the route's JS chunk when the user hovers/focuses a link that's
 * about to be navigated to, so the click itself feels instant. Uses the
 * same dynamic import() specifiers as the router, so the browser's module
 * cache is shared — this doesn't double-fetch anything.
 */
import { stripBase } from './router.js';

const loaders = {
  product: () => import('../pages/product.js'),
  home: () => import('../pages/home.js'),
};

const warmed = new Set();

function warm(key) {
  if (warmed.has(key)) return;
  warmed.add(key);
  loaders[key]?.().catch(() => warmed.delete(key));
}

function handlePointer(event) {
  // event.target can be a non-Element (e.g. `document`) for some focus events.
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return;
  const path = stripBase(url.pathname);
  if (path.startsWith('/product/')) warm('product');
  else if (path === '/' || path === '/products') warm('home');
}

export function initPrefetch() {
  document.addEventListener('pointerenter', handlePointer, { capture: true, passive: true });
  document.addEventListener('focusin', handlePointer, { passive: true });
}
