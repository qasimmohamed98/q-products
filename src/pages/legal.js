import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { legalContent } from '../data/content.js';
import { navigate } from '../core/router.js';

/** Shared template for /privacy and /terms — same shape, different static content. */
export async function LegalPage({ root, kind }) {
  const locale = getLocale();
  const content = legalContent[kind][locale];
  const path = kind === 'privacy' ? '/privacy' : '/terms';

  applySEO({ title: content.title, description: content.title, path });

  const page = el('div', { class: 'page page--static container' }, [
    Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: content.title, path }]),
    el('div', { class: 'legal-page__head' }, [
      el('h1', { class: 'static-page__title' }, content.title),
      el('span', { class: 'legal-page__draft-badge' }, t('legal_page.draft_notice')),
    ]),
    el('p', { class: 'static-page__lead' }, content.draftNotice),
    ...content.sections.map((s) => el('section', { class: 'legal-section' }, [el('h2', {}, s.heading), el('p', {}, s.body)])),
  ]);

  mount(root, page);
  const off = onLocaleChange(() => navigate(path));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
