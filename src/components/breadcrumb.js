import { el } from '../utils/dom.js';
import { t } from '../core/i18n.js';

/** Visible counterpart to the BreadcrumbList JSON-LD already applied via core/seo.js. */
export function Breadcrumb(items) {
  return el('nav', { class: 'breadcrumb', 'aria-label': t('breadcrumb.label') }, [
    el(
      'ol',
      { class: 'breadcrumb__list' },
      items.map((item, i) => {
        const isLast = i === items.length - 1;
        return el('li', { class: 'breadcrumb__item' }, [
          isLast ? el('span', { 'aria-current': 'page' }, item.name) : el('a', { href: item.path }, item.name),
        ]);
      })
    ),
  ]);
}
