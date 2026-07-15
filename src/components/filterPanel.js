import { el } from '../utils/dom.js';
import { t } from '../core/i18n.js';
import { CATEGORIES, PLATFORMS, PRODUCT_STATUS, SORT_OPTIONS } from '../data/constants.js';
import { defaultFilters } from '../core/filters.js';

function selectField(label, name, options, current, onChange, includeAll = true) {
  return el('label', { class: 'filter-field' }, [
    el('span', { class: 'filter-field__label' }, label),
    el(
      'select',
      {
        class: 'filter-field__select',
        'on:change': (e) => onChange(name, e.target.value),
      },
      [
        includeAll ? el('option', { value: 'all', selected: current === 'all' || undefined }, t('filters.all')) : null,
        ...options,
      ]
    ),
  ]);
}

export function FilterPanel({ filters, onChange, showCategory = true }) {
  const state = { ...defaultFilters, ...filters };

  function update(key, value) {
    state[key] = key === 'featuredOnly' ? value : value;
    onChange({ ...state });
  }

  const categoryOptions = CATEGORIES.map((c) =>
    el('option', { value: c, selected: state.category === c || undefined }, t(`categories.${c}`))
  );
  const statusOptions = PRODUCT_STATUS.map((s) =>
    el('option', { value: s, selected: state.status === s || undefined }, t(`status.${s}`))
  );
  const platformOptions = PLATFORMS.map((p) =>
    el('option', { value: p, selected: state.platform === p || undefined }, t(`platforms.${p}`))
  );
  const sortOptions = SORT_OPTIONS.map((s) =>
    el('option', { value: s, selected: state.sort === s || undefined }, t(`filters.sort_${s === 'alphabetical' ? 'alpha' : s}`))
  );

  const featuredToggle = el('label', { class: 'filter-field filter-field--checkbox' }, [
    el('input', {
      type: 'checkbox',
      checked: state.featuredOnly || undefined,
      'on:change': (e) => update('featuredOnly', e.target.checked),
    }),
    el('span', {}, t('filters.featured_only')),
  ]);

  return el('div', { class: 'filter-panel', role: 'group', 'aria-label': t('filters.title') }, [
    showCategory ? selectField(t('filters.category'), 'category', categoryOptions, state.category, update) : null,
    selectField(t('filters.status'), 'status', statusOptions, state.status, update),
    selectField(t('filters.platform'), 'platform', platformOptions, state.platform, update),
    selectField(t('filters.sort_by'), 'sort', sortOptions, state.sort, update, false),
    featuredToggle,
  ]);
}
