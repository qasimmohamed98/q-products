import { siteConfig } from '../data/config.js';

function setMeta(name, content, attr = 'name') {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function clearJsonLd(id) {
  document.getElementById(id)?.remove();
}

/**
 * Applies a full meta-tag set (title, description, OpenGraph, Twitter, canonical)
 * for the current route. Call once per page/route change.
 */
export function applySEO({ title, description, path = '', image, type = 'website', noindex = false }) {
  const fullTitle = title ? `${title} — ${siteConfig.name}` : siteConfig.name;
  const url = `${siteConfig.url}${path}`;
  const absoluteImage = image && image.startsWith('/') ? `${siteConfig.url}${image}` : image;

  document.title = fullTitle;
  setMeta('description', description);
  setCanonical(url);
  if (noindex) setMeta('robots', 'noindex, nofollow');
  else document.head.querySelector('meta[name="robots"]')?.remove();

  setMeta('og:title', fullTitle, 'property');
  setMeta('og:description', description, 'property');
  setMeta('og:type', type, 'property');
  setMeta('og:url', url, 'property');
  setMeta('og:site_name', siteConfig.name, 'property');
  if (absoluteImage) setMeta('og:image', absoluteImage, 'property');

  setMeta('twitter:card', absoluteImage ? 'summary_large_image' : 'summary');
  setMeta('twitter:title', fullTitle);
  setMeta('twitter:description', description);
  if (siteConfig.social.twitter) setMeta('twitter:site', siteConfig.social.twitter);
  if (absoluteImage) setMeta('twitter:image', absoluteImage);
}

export function applyProductStructuredData(product, locale) {
  setJsonLd('ld-product', {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name[locale],
    description: product.description[locale],
    applicationCategory: product.category,
    operatingSystem: product.platforms.join(', '),
    url: `${siteConfig.url}/product/${product.slug}`,
    softwareVersion: product.versions?.[0]?.version,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  });
}

export function applyBreadcrumbStructuredData(items) {
  setJsonLd('ld-breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  });
}
