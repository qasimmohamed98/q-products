import { el } from '../utils/dom.js';
import { t, getLocale } from '../core/i18n.js';

export function ProductCard(product) {
  const locale = getLocale();
  const latestVersion = product.versions?.[0]?.version;
  const media = product.gallery?.[0];
  return el('a', { href: `/product/${product.slug}`, class: 'product-card fade-in' }, [
    media &&
      el('img', {
        class: 'product-card__media',
        src: media.src,
        alt: media.alt?.[locale] || '',
        width: '400',
        height: '250',
        loading: 'lazy',
      }),
    el('div', { class: 'product-card__body' }, [
      el('div', { class: 'product-card__head' }, [
        el('h3', { class: 'product-card__title' }, product.name[locale]),
        el('span', { class: `badge badge--${product.status}` }, t(`status.${product.status}`)),
      ]),
      el('p', { class: 'product-card__tagline' }, product.tagline[locale]),
      el('div', { class: 'product-card__specs' }, [
        latestVersion && el('span', {}, `v${latestVersion}`),
        latestVersion && el('span', { class: 'spec-sep' }, '·'),
        el('span', {}, t(`categories.${product.category}`)),
      ].filter(Boolean)),
      el(
        'div',
        { class: 'product-card__platforms' },
        product.platforms.map((p) => el('span', { class: 'chip', title: t(`platforms.${p}`) }, t(`platforms.${p}`)))
      ),
    ]),
  ]);
}
