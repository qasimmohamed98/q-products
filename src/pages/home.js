import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { getAllProducts, getFeaturedProducts, getCategoryCountsSync } from '../services/productService.js';
import { ProductCard } from '../components/productCard.js';
import { iconSvg } from '../utils/icons.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { siteConfig } from '../data/config.js';
import { navigate } from '../core/router.js';
import { CATEGORIES } from '../data/constants.js';

/** Light landing page: pitch + entry points into /products and /category/:slug — the full catalog lives at /products. */
export async function HomePage({ root }) {
  const locale = getLocale();
  applySEO({
    title: null,
    description: siteConfig.description[locale],
    path: '/',
  });

  const allProducts = await getAllProducts();
  const featured = await getFeaturedProducts();

  const searchInput = el('input', {
    type: 'search',
    class: 'search-bar__input',
    placeholder: t('nav.search_placeholder'),
    'aria-label': t('nav.search_placeholder'),
    autocomplete: 'off',
  });

  const searchForm = el(
    'form',
    {
      class: 'search-bar',
      'on:submit': (e) => {
        e.preventDefault();
        const q = searchInput.value.trim();
        navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
      },
    },
    [el('span', { class: 'search-bar__icon', 'aria-hidden': 'true', html: iconSvg('search', { size: 18 }) }), searchInput]
  );

  // Only categories that actually hold a product — linking to an empty category tile
  // is a dead end for the person clicking it, not a discovery opportunity.
  const categoryCounts = getCategoryCountsSync();
  const nonEmptyCategories = CATEGORIES.filter((cat) => categoryCounts[cat] > 0);
  const categoryCards = nonEmptyCategories.map((cat) =>
    el('a', { href: `/category/${cat}`, class: 'category-card' }, [
      el('span', { class: 'category-card__name' }, t(`categories.${cat}`)),
      el('span', { class: 'category-card__count' }, String(categoryCounts[cat])),
    ])
  );
  // A "browse by category" chooser only makes sense once there's an actual choice to make.
  const categorySection =
    nonEmptyCategories.length > 1
      ? el('section', { class: 'container products-section' }, [
          el('h2', { class: 'section-title' }, t('home.browse_categories_title')),
          el('div', { class: 'category-grid' }, categoryCards),
        ])
      : null;

  const featuredGrid = featured.length
    ? el('section', { class: 'container products-section' }, [
        el('div', { class: 'section-head' }, [
          el('h2', { class: 'section-title' }, t('home.featured_title')),
          el('a', { class: 'section-head__link', href: '/products' }, t('home.view_all_products')),
        ]),
        el('div', { class: 'product-grid' }, featured.map((p) => ProductCard(p))),
      ])
    : null;

  const page = el('div', { class: 'page page--home' }, [
    el('section', { class: 'hero fade-in' }, [
      el('div', { class: 'container' }, [
        el('span', { class: 'hero__eyebrow' }, t('home.eyebrow', { count: allProducts.length })),
        el('h1', { class: 'hero__title' }, t('home.hero_title')),
        el('p', { class: 'hero__subtitle' }, t('home.hero_subtitle')),
        searchForm,
      ]),
    ]),
    categorySection,
    featuredGrid,
  ].filter(Boolean));

  mount(root, page);

  const off = onLocaleChange(() => navigate('/'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
