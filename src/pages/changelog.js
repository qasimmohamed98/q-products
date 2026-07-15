import { el, mount } from '../utils/dom.js';
import { t, getLocale, onLocaleChange } from '../core/i18n.js';
import { Breadcrumb } from '../components/breadcrumb.js';
import { applySEO, clearJsonLd } from '../core/seo.js';
import { getChangelogEntries } from '../services/productService.js';
import { formatDate } from '../utils/helpers.js';
import { navigate } from '../core/router.js';

export async function ChangelogPage({ root }) {
  const locale = getLocale();
  const entries = await getChangelogEntries();

  applySEO({ title: t('changelog_page.title'), description: t('changelog_page.subtitle'), path: '/changelog' });

  const list = el(
    'ol',
    { class: 'version-list' },
    entries.map((v) =>
      el('li', {}, [
        el('div', { class: 'version-list__head' }, [
          el('a', { class: 'changelog__product', href: `/product/${v.product.slug}` }, v.product.name[locale]),
          el('strong', {}, `v${v.version}`),
          el('span', {}, formatDate(v.date, locale)),
        ]),
        el('p', {}, v.notes[locale]),
      ])
    )
  );

  const page = el('div', { class: 'page page--static container' }, [
    Breadcrumb([{ name: t('nav.home'), path: '/' }, { name: t('changelog_page.title'), path: '/changelog' }]),
    el('span', { class: 'hero__eyebrow' }, t('changelog_page.eyebrow')),
    el('h1', { class: 'static-page__title' }, t('changelog_page.title')),
    el('p', { class: 'static-page__lead' }, t('changelog_page.subtitle')),
    list,
  ]);

  mount(root, page);
  const off = onLocaleChange(() => navigate('/changelog'));
  return () => {
    off();
    clearJsonLd('ld-breadcrumb');
  };
}
