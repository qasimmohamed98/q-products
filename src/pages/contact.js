import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { contactContent } from '../data/content.js';
import { siteConfig } from '../data/config.js';
import { iconSvg } from '../utils/icons.js';
import { navigate } from '../core/router.js';

export async function ContactPage({ root }) {
  const locale = getLocale();
  const content = contactContent[locale];

  applySEO({ title: t('contact_page.title'), description: content.lead, path: '/contact' });

  const page = el('div', { class: 'page page--static container' }, [
    Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('contact_page.title'), path: '/contact' }]),
    el('span', { class: 'hero__eyebrow' }, t('contact_page.eyebrow')),
    el('h1', { class: 'static-page__title' }, t('contact_page.title')),
    el('p', { class: 'static-page__lead' }, content.lead),
    el('dl', { class: 'contact-facts' }, [
      el('dt', {}, t('contact_page.email_label')),
      el('dd', {}, el('a', { class: 'btn btn--ghost', href: `mailto:${content.email}` }, [
        el('span', { html: iconSvg('link', { size: 16 }) }),
        content.email,
      ])),
      el('dt', {}, t('contact_page.response_time_label')),
      el('dd', {}, content.responseTime),
    ]),
    siteConfig.social.twitter || siteConfig.social.github
      ? el('div', { class: 'contact-socials' }, [
          siteConfig.social.twitter &&
            el('a', { class: 'btn btn--icon', href: `https://x.com/${siteConfig.social.twitter.replace('@', '')}`, target: '_blank', rel: 'noopener', 'aria-label': 'Twitter/X' }, el('span', { html: iconSvg('share', { size: 17 }) })),
          siteConfig.social.github &&
            el('a', { class: 'btn btn--icon', href: siteConfig.social.github, target: '_blank', rel: 'noopener', 'aria-label': 'GitHub' }, el('span', { html: iconSvg('code', { size: 17 }) })),
        ].filter(Boolean))
      : null,
  ].filter(Boolean));

  mount(root, page);
  const off = onLocaleChange(() => navigate('/contact'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
