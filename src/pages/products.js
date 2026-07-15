import { el, mount, clear } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { getAllProducts } from '../services/productService.js';
import { ProductCard } from '../components/productCard.js';
import { SearchBar } from '../components/searchBar.js';
import { FilterPanel } from '../components/filterPanel.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { searchProducts } from '../core/search.js';
import { applyFilters, defaultFilters } from '../core/filters.js';
import { applySEO, applyBreadcrumbStructuredData, clearJsonLd } from '../core/seo.js';
import { siteConfig } from '../data/config.js';
import { navigate, replaceQuery } from '../core/router.js';

/** The full, filterable catalog — the canonical destination for "browse everything" (see /category/:slug for a single category). */
export async function ProductsPage({ root, query }) {
  const locale = getLocale();
  applySEO({
    title: t('products_page.title'),
    description: siteConfig.description[locale],
    path: '/products',
  });
  applyBreadcrumbStructuredData([
    { name: t('nav.home'), path: '/' },
    { name: t('nav.products'), path: '/products' },
  ]);

  const allProducts = await getAllProducts();
  const state = {
    query: query.q || '',
    filters: {
      ...defaultFilters,
      category: query.category || defaultFilters.category,
      status: query.status || defaultFilters.status,
      platform: query.platform || defaultFilters.platform,
      sort: query.sort || defaultFilters.sort,
      featuredOnly: query.featured === '1',
    },
  };

  const grid = el('div', { class: 'product-grid' });
  const emptyState = el('p', { class: 'empty-state', hidden: true }, t('home.no_results'));
  const resultsWrap = el('div', {}, [grid, emptyState]);

  function syncUrl() {
    replaceQuery({
      q: state.query,
      category: state.filters.category,
      status: state.filters.status,
      platform: state.filters.platform,
      sort: state.filters.sort,
      featured: state.filters.featuredOnly ? '1' : '',
    });
  }

  function renderResults() {
    let list = searchProducts(allProducts, state.query, locale);
    list = applyFilters(list, state.filters);
    clear(grid);
    if (list.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      list.forEach((p) => grid.append(ProductCard(p)));
    }
  }

  const page = el('div', { class: 'page page--products' }, [
    el('div', { class: 'container' }, [Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('nav.products'), path: '/products' }])]),
    el('section', { class: 'hero fade-in' }, [
      el('div', { class: 'container' }, [
        el('span', { class: 'hero__eyebrow' }, t('products_page.eyebrow', { count: allProducts.length })),
        el('h1', { class: 'hero__title' }, t('products_page.title')),
        el('p', { class: 'hero__subtitle' }, t('products_page.subtitle')),
        SearchBar({
          initialValue: state.query,
          onSearch: (q) => {
            state.query = q;
            renderResults();
            syncUrl();
          },
        }),
      ]),
    ]),
    el('section', { class: 'container products-section' }, [
      FilterPanel({
        filters: state.filters,
        onChange: (f) => {
          state.filters = f;
          renderResults();
          syncUrl();
        },
      }),
      resultsWrap,
    ]),
  ]);

  renderResults();
  mount(root, page);

  const off = onLocaleChange(() => navigate('/products'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
