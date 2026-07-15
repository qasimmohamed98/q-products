import { el, mount } from '../utils/dom.js';
import { t, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { navigate } from '../core/router.js';

function cta(titleKey, bodyKey, linkKey, href) {
  return el('a', { class: 'support-cta', href }, [
    el('h2', { class: 'support-cta__title' }, t(titleKey)),
    el('p', { class: 'support-cta__body' }, t(bodyKey)),
    el('span', { class: 'support-cta__link' }, t(linkKey)),
  ]);
}

/** Light "where do I go" hub — the actual Q&A content lives at /faq. */
export async function SupportPage({ root }) {
  applySEO({ title: t('support_page.title'), description: t('support_page.lead'), path: '/support' });

  const page = el('div', { class: 'page page--static container' }, [
    Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('support_page.title'), path: '/support' }]),
    el('span', { class: 'hero__eyebrow' }, t('support_page.eyebrow')),
    el('h1', { class: 'static-page__title' }, t('support_page.title')),
    el('p', { class: 'static-page__lead' }, t('support_page.lead')),
    el('div', { class: 'support-cta-grid' }, [
      cta('support_page.faq_cta_title', 'support_page.faq_cta_body', 'support_page.faq_cta_link', '/faq'),
      cta('support_page.contact_cta_title', 'support_page.contact_cta_body', 'support_page.contact_cta_link', '/contact'),
    ]),
  ]);

  mount(root, page);
  const off = onLocaleChange(() => navigate('/support'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
