import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { siteFaqs } from '../data/content.js';
import { getAllProductFaqs } from '../services/productService.js';
import { navigate } from '../core/router.js';

function faqItem(q, a) {
  return el('details', { class: 'faq-item' }, [el('summary', {}, q), el('p', {}, a)]);
}

export async function FaqPage({ root }) {
  const locale = getLocale();
  const productFaqGroups = await getAllProductFaqs();

  applySEO({ title: t('faq_page.title'), description: t('faq_page.eyebrow'), path: '/faq' });

  const generalSection = el('section', { class: 'product-section' }, [
    el('h2', { class: 'section-title' }, t('faq_page.general_title')),
    el('div', { class: 'faq-list' }, siteFaqs.map((f) => faqItem(f.q[locale], f.a[locale]))),
  ]);

  const productSection = productFaqGroups.length
    ? el('section', { class: 'product-section' }, [
        el('h2', { class: 'section-title' }, t('faq_page.product_faqs_title')),
        el(
          'div',
          { class: 'support-product-faqs' },
          productFaqGroups.map(({ product, faqs }) =>
            el('div', { class: 'support-product-faqs__group' }, [
              el('a', { class: 'support-product-faqs__title', href: `/product/${product.slug}` }, product.name[locale]),
              el('div', { class: 'faq-list' }, faqs.map((f) => faqItem(f.q[locale], f.a[locale]))),
            ])
          )
        ),
      ])
    : null;

  const page = el('div', { class: 'page page--static' }, [
    el('div', { class: 'container' }, [
      Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('faq_page.title'), path: '/faq' }]),
      el('span', { class: 'hero__eyebrow' }, t('faq_page.eyebrow')),
      el('h1', { class: 'static-page__title' }, t('faq_page.title')),
    ]),
    generalSection,
    productSection,
    el('div', { class: 'container' }, [
      el('a', { class: 'btn btn--primary', href: '/contact' }, t('faq_page.contact_cta')),
    ]),
  ].filter(Boolean));

  mount(root, page);
  const off = onLocaleChange(() => navigate('/faq'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
