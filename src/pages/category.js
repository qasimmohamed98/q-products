import { el, mount, clear } from '../utils/dom.js';
import { t, onLocaleChange } from '../core/i18n.js';
import { getProductsByCategory } from '../services/productService.js';
import { ProductCard } from '../components/productCard.js';
import { FilterPanel } from '../components/filterPanel.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applyFilters, defaultFilters } from '../core/filters.js';
import { applySEO, applyBreadcrumbStructuredData, clearJsonLd } from '../core/seo.js';
import { navigate, replaceQuery } from '../core/router.js';
import { CATEGORIES } from '../data/constants.js';
import { NotFoundPage } from './notFound.js';

/** First-class, prerendered, bookmarkable category listing — a11y/SEO improvement over the old client-only category filter. */
export async function CategoryPage({ root, params, query }) {
  const { category } = params;
  if (!CATEGORIES.includes(category)) return NotFoundPage({ root });

  const categoryLabel = t(`categories.${category}`);
  const products = await getProductsByCategory(category);

  applySEO({
    title: categoryLabel,
    description: t('category_page.subtitle', { count: products.length }),
    path: `/category/${category}`,
  });
  applyBreadcrumbStructuredData([
    { name: t('nav.home'), path: '/' },
    { name: t('nav.products'), path: '/products' },
    { name: categoryLabel, path: `/category/${category}` },
  ]);
  const state = {
    filters: {
      ...defaultFilters,
      category,
      status: query.status || defaultFilters.status,
      platform: query.platform || defaultFilters.platform,
      sort: query.sort || defaultFilters.sort,
      featuredOnly: query.featured === '1',
    },
  };

  const grid = el('div', { class: 'product-grid' });
  const emptyState = el('p', { class: 'empty-state', hidden: true }, t('category_page.empty'));
  const resultsWrap = el('div', {}, [grid, emptyState]);

  function renderResults() {
    const list = applyFilters(products, state.filters);
    clear(grid);
    if (list.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      list.forEach((p) => grid.append(ProductCard(p)));
    }
  }

  const page = el('div', { class: 'page page--category' }, [
    el('div', { class: 'container' }, [
      Breadcrumb([
        { name: t('nav.home'), path: '/' },
        { name: t('nav.products'), path: '/products' },
        { name: categoryLabel, path: `/category/${category}` },
      ]),
    ]),
    el('section', { class: 'hero fade-in' }, [
      el('div', { class: 'container' }, [
        el('span', { class: 'hero__eyebrow' }, t('category_page.eyebrow')),
        el('h1', { class: 'hero__title' }, categoryLabel),
        el('p', { class: 'hero__subtitle' }, t('category_page.subtitle', { count: products.length })),
        el('a', { class: 'btn btn--ghost', href: '/products' }, t('category_page.view_all')),
      ]),
    ]),
    el('section', { class: 'container products-section' }, [
      FilterPanel({
        filters: state.filters,
        showCategory: false,
        onChange: (f) => {
          state.filters = f;
          renderResults();
          replaceQuery({ status: f.status, platform: f.platform, sort: f.sort, featured: f.featuredOnly ? '1' : '' });
        },
      }),
      resultsWrap,
    ]),
  ]);

  renderResults();
  mount(root, page);

  const off = onLocaleChange(() => navigate(`/category/${category}`));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
