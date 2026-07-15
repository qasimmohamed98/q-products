import { el } from '../utils/dom.js';
import { t } from '../core/i18n.js';
import { siteConfig } from '../data/config.js';
import { iconSvg } from '../utils/icons.js';
import { CATEGORIES } from '../data/constants.js';
import { getCategoryCountsSync } from '../services/productService.js';

function footerColumn(title, links) {
  return el('div', { class: 'footer-col' }, [
    el('h3', { class: 'footer-col__title' }, title),
    el('ul', { class: 'footer-col__list' }, links.map((link) => el('li', {}, el('a', { href: link.href }, link.label)))),
  ]);
}

export function Footer() {
  const year = new Date().getFullYear();

  // Same rule as the home page's category teasers: never link to an empty category.
  const categoryCounts = getCategoryCountsSync();
  const productLinks = [
    { href: '/products', label: t('footer.all_products') },
    ...CATEGORIES.filter((c) => categoryCounts[c] > 0).map((c) => ({ href: `/category/${c}`, label: t(`categories.${c}`) })),
  ];
  const companyLinks = [
    { href: '/about', label: t('nav.about') },
    { href: '/changelog', label: t('nav.changelog') },
    { href: '/contact', label: t('nav.contact') },
  ];
  const supportLinks = [
    { href: '/support', label: t('nav.support') },
    { href: '/faq', label: t('nav.faq') },
    { href: '/privacy', label: t('nav.privacy') },
    { href: '/terms', label: t('nav.terms') },
  ];

  const socialLinks = el(
    'div',
    { class: 'site-footer__socials' },
    [
      siteConfig.social.twitter &&
        el('a', { class: 'btn btn--icon', href: `https://x.com/${siteConfig.social.twitter.replace('@', '')}`, target: '_blank', rel: 'noopener', 'aria-label': 'Twitter/X' }, el('span', { html: iconSvg('share', { size: 16 }) })),
      siteConfig.social.github &&
        el('a', { class: 'btn btn--icon', href: siteConfig.social.github, target: '_blank', rel: 'noopener', 'aria-label': 'GitHub' }, el('span', { html: iconSvg('code', { size: 16 }) })),
    ].filter(Boolean)
  );

  return el('footer', { class: 'site-footer' }, [
    el('div', { class: 'site-footer__inner container' }, [
      el('div', { class: 'site-footer__grid' }, [
        footerColumn(t('footer.products_col'), productLinks),
        footerColumn(t('footer.company_col'), companyLinks),
        footerColumn(t('footer.support_col'), supportLinks),
        el('div', { class: 'footer-col' }, [
          el('h3', { class: 'footer-col__title' }, t('footer.follow_us')),
          socialLinks,
        ]),
      ]),
      el('div', { class: 'site-footer__bottom' }, [
        el('p', {}, `© ${year} ${siteConfig.name} — ${t('footer.rights')}`),
        el('p', { class: 'site-footer__made-with' }, t('footer.made_with')),
      ]),
    ]),
  ]);
}
