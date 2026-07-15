const routes = [];
let notFoundHandler = null;
let currentCleanup = null;

// Deployed under a subpath (see vite.config.js `base`) — route patterns are
// registered base-less (e.g. '/product/:slug'), so the real browser pathname
// needs the prefix stripped before matching, and added back when navigating.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function stripBase(pathname) {
  if (BASE && pathname.startsWith(BASE)) return pathname.slice(BASE.length) || '/';
  return pathname;
}

export function registerRoute(pattern, handler) {
  // pattern like '/', '/product/:slug', '/category/:category'
  const paramNames = [];
  const regex = new RegExp(
    '^' +
      pattern
        .replace(/\/:[^/]+/g, (match) => {
          paramNames.push(match.slice(2));
          return '/([^/]+)';
        })
        .replace(/\//g, '\\/') +
      '$'
  );
  routes.push({ regex, paramNames, handler });
}

export function registerNotFound(handler) {
  notFoundHandler = handler;
}

function parseLocation() {
  const path = stripBase(location.pathname).replace(/\/+$/, '') || '/';
  const query = Object.fromEntries(new URLSearchParams(location.search));
  return { path, query };
}

async function resolve() {
  const { path, query } = parseLocation();
  for (const route of routes) {
    const match = path.match(route.regex);
    if (match) {
      const params = {};
      route.paramNames.forEach((name, i) => (params[name] = decodeURIComponent(match[i + 1])));
      if (typeof currentCleanup === 'function') currentCleanup();
      currentCleanup = await route.handler({ params, query });
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      return;
    }
  }
  if (typeof currentCleanup === 'function') currentCleanup();
  currentCleanup = notFoundHandler ? await notFoundHandler() : null;
}

/** Reflects in-page state (search/filters) into the URL without re-running the route handler. */
export function replaceQuery(query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === '' || value == null || value === 'all' || value === false) continue;
    params.set(key, value);
  }
  const search = params.toString();
  const url = location.pathname + (search ? `?${search}` : '');
  history.replaceState({}, '', url);
}

export function navigate(path) {
  const fullPath = BASE + path;
  if (location.pathname === fullPath) {
    resolve();
  } else {
    history.pushState({}, '', fullPath);
    resolve();
  }
}

function onLinkClick(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest('a');
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return;
  if (link.hasAttribute('data-external')) return;
  event.preventDefault();
  navigate(stripBase(url.pathname) + url.search);
}

export function initRouter() {
  window.addEventListener('popstate', resolve);
  document.addEventListener('click', onLinkClick);
  resolve();
}
