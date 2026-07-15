import { el } from '../utils/dom.js';
import { debounce } from '../utils/helpers.js';
import { t } from '../core/i18n.js';
import { iconSvg } from '../utils/icons.js';

/** Instant search input. Calls onSearch(query) debounced as the user types. */
export function SearchBar({ onSearch, initialValue = '' }) {
  const debounced = debounce(onSearch, 150);
  const input = el('input', {
    type: 'search',
    class: 'search-bar__input',
    placeholder: t('nav.search_placeholder'),
    value: initialValue,
    autocomplete: 'off',
    'aria-label': t('nav.search_placeholder'),
    'on:input': (e) => debounced(e.target.value),
  });

  const wrapper = el('div', { class: 'search-bar' }, [
    el('span', { class: 'search-bar__icon', 'aria-hidden': 'true', html: iconSvg('search', { size: 18 }) }),
    input,
  ]);

  return wrapper;
}
