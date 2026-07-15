import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { aboutContent } from '../data/content.js';
import { navigate } from '../core/router.js';

export async function AboutPage({ root }) {
  const locale = getLocale();
  const content = aboutContent[locale];

  applySEO({ title: t('about_page.title'), description: content.lead, path: '/about' });

  const page = el('div', { class: 'page page--static container' }, [
    Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('about_page.title'), path: '/about' }]),
    el('span', { class: 'hero__eyebrow' }, t('about_page.eyebrow')),
    el('h1', { class: 'static-page__title' }, t('about_page.title')),
    el('p', { class: 'static-page__lead' }, content.lead),
    el('div', { class: 'static-page__body' }, content.body.map((p) => el('p', {}, p))),
  ]);

  mount(root, page);
  const off = onLocaleChange(() => navigate('/about'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
