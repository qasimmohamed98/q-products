import { el, mount, clear } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { getProductBySlug, getRelatedProducts } from '../services/productService.js';
import { ProductCard } from '../components/productCard.js';
import { ShareButton } from '../components/shareButtons.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { iconSvg } from '../utils/icons.js';
import { applySEO, applyProductStructuredData, applyBreadcrumbStructuredData, clearJsonLd } from '../core/seo.js';
import { formatDate } from '../utils/helpers.js';
import { navigate } from '../core/router.js';
import { NotFoundPage } from './notFound.js';

function iconLinkBtn(href, iconName, label) {
  if (!href) return null;
  return el(
    'a',
    { class: 'btn btn--icon', href, target: '_blank', rel: 'noopener', title: label, 'aria-label': label },
    el('span', { html: iconSvg(iconName, { size: 17 }) })
  );
}

function section(titleKey, content) {
  if (!content || (Array.isArray(content) && content.length === 0)) return null;
  return el('section', { class: 'product-section fade-in' }, [
    el('h2', { class: 'section-title' }, t(titleKey)),
    content,
  ]);
}

export async function ProductPage({ root, params }) {
  const product = await getProductBySlug(params.slug);
  if (!product) return NotFoundPage({ root });

  const locale = getLocale();

  applySEO({
    title: product.name[locale],
    description: product.tagline[locale],
    path: `/product/${product.slug}`,
    image: product.gallery?.[0]?.src,
    type: 'product',
  });
  applyProductStructuredData(product, locale);
  const breadcrumbItems = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.products'), path: '/products' },
    { name: t(`categories.${product.category}`), path: `/category/${product.category}` },
    { name: product.name[locale], path: `/product/${product.slug}` },
  ];
  applyBreadcrumbStructuredData(breadcrumbItems);

  const hero = el('section', { class: 'product-hero fade-in' }, [
    el('div', { class: 'container product-hero__inner' }, [
      el('div', { class: 'product-hero__icon', style: `background:${product.color}22;color:${product.color}` }, product.icon),
      el('div', {}, [
        el('div', { class: 'product-hero__head' }, [
          el('h1', {}, product.name[locale]),
          el('span', { class: `badge badge--${product.status}` }, t(`status.${product.status}`)),
        ]),
        el('p', { class: 'product-hero__tagline' }, product.tagline[locale]),
        el(
          'div',
          { class: 'product-hero__platforms' },
          product.platforms.map((p) => el('span', { class: 'chip' }, t(`platforms.${p}`)))
        ),
        el('p', { class: 'product-hero__desc' }, product.description[locale]),
        el('div', { class: 'product-hero__meta' }, [
          product.versions?.[0]?.version && el('span', {}, `v${product.versions[0].version}`),
          el('span', {}, t(`categories.${product.category}`)),
          product.releaseDate && el('span', {}, `${t('product.released_on')}: ${formatDate(product.releaseDate, locale)}`),
          product.updatedDate && el('span', {}, `${t('product.updated_on')}: ${formatDate(product.updatedDate, locale)}`),
        ].filter(Boolean)),
        el('div', { class: 'product-hero__links' }, [
          // One clear primary action, plus a compact icon-only row for the
          // secondary destinations (Play Store, GitHub, docs, share) —
          // avoids a wall of same-weight text buttons.
          product.links?.website &&
            el(
              'a',
              { class: 'btn btn--primary', href: product.links.website, target: '_blank', rel: 'noopener' },
              [el('span', { html: iconSvg('external-link', { size: 16 }) }), t('actions.visit_website')]
            ),
          el('div', { class: 'product-hero__icon-links' }, [
            iconLinkBtn(product.links?.playStore, 'play', t('actions.get_on_play')),
            iconLinkBtn(product.links?.github, 'code', t('actions.view_on_github')),
            iconLinkBtn(product.links?.docs, 'book', t('actions.documentation')),
            ShareButton({ title: product.name[locale], path: `/product/${product.slug}` }),
          ].filter(Boolean)),
        ]),
      ]),
    ]),
  ]);

  const gallery = product.gallery?.length
    ? el(
        'div',
        { class: 'media-strip' },
        // Gallery sits right below the hero (likely above the fold), so the first
        // image loads eagerly to avoid hurting LCP; explicit width/height on every
        // image reserves layout space before decode, preventing footer reflow (CLS).
        product.gallery.map((g, i) =>
          el('img', {
            src: g.src,
            alt: g.alt?.[locale] || '',
            width: '960',
            height: '540',
            loading: i === 0 ? 'eager' : 'lazy',
            fetchpriority: i === 0 ? 'high' : undefined,
            decoding: 'async',
            class: 'media-strip__item',
          })
        )
      )
    : null;

  const screenshots = product.screenshots?.length
    ? el(
        'div',
        { class: 'media-strip' },
        product.screenshots.map((s) =>
          el('img', { src: s.src, alt: s.alt?.[locale] || '', width: '960', height: '540', loading: 'lazy', decoding: 'async', class: 'media-strip__item' })
        )
      )
    : null;

  const features = product.features?.length
    ? el('ul', { class: 'feature-list' }, product.features.map((f) => el('li', {}, `✓ ${f[locale]}`)))
    : null;

  const downloads = product.downloads?.length
    ? el(
        'div',
        { class: 'download-grid' },
        product.downloads.map((d) =>
          el('a', { class: 'download-card', href: d.url }, [
            el('span', { class: 'download-card__platform' }, t(`platforms.${d.platform}`)),
            el('span', { class: 'download-card__label' }, d.label),
            el('span', { class: 'download-card__size' }, d.size),
          ])
        )
      )
    : null;

  const versions = product.versions?.length
    ? el(
        'ol', { class: 'version-list' },
        product.versions.map((v) =>
          el('li', {}, [
            el('div', { class: 'version-list__head' }, [el('strong', {}, `v${v.version}`), el('span', {}, formatDate(v.date, locale))]),
            el('p', {}, v.notes[locale]),
          ])
        )
      )
    : null;

  const requirements = product.systemRequirements?.[locale]
    ? el('p', {}, product.systemRequirements[locale])
    : null;

  const faqs = product.faqs?.length
    ? el(
        'div', { class: 'faq-list' },
        product.faqs.map((f) =>
          el('details', { class: 'faq-item' }, [el('summary', {}, f.q[locale]), el('p', {}, f.a[locale])])
        )
      )
    : null;

  const related = await getRelatedProducts(product);
  const relatedSection = related.length
    ? el('div', { class: 'product-grid' }, related.map((p) => ProductCard(p)))
    : null;

  const page = el('div', { class: 'page page--product' }, [
    el('div', { class: 'container' }, [Breadcrumb(breadcrumbItems)]),
    hero,
    el('div', { class: 'container' }, [
      section('product.gallery_title', gallery),
      section('product.features_title', features),
      section('product.screenshots_title', screenshots),
      section('product.downloads_title', downloads),
      section('product.versions_title', versions),
      section('product.requirements_title', requirements),
      section('product.faqs_title', faqs),
      section('product.related_title', relatedSection),
    ].filter(Boolean)),
  ]);

  mount(root, page);

  const off = onLocaleChange(() => navigate(`/product/${product.slug}`));
  return () => {
    off();
    clearJsonLd('ld-product');
    clearJsonLd('ld-breadcrumb');
  };
}
