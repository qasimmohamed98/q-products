import { el, mount } from '../utils/dom.js';
import { t } from '../core/i18n.js';
import { applySEO } from '../core/seo.js';

export function NotFoundPage({ root }) {
  applySEO({ title: t('not_found.title'), description: t('not_found.body'), path: '/404' });

  const page = el('div', { class: 'page page--not-found fade-in container' }, [
    el('h1', {}, '404'),
    el('h2', {}, t('not_found.title')),
    el('p', {}, t('not_found.body')),
    el('a', { class: 'btn btn--primary', href: '/' }, t('actions.back_home')),
  ]);
  mount(root, page);
  return null;
}
