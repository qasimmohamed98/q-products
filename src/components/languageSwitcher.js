import { el } from '../utils/dom.js';
import { getLocale, setLocale, t } from '../core/i18n.js';
import { notifyInfo } from '../core/notifications.js';
import { siteConfig } from '../data/config.js';

export function LanguageSwitcher() {
  const select = el(
    'select',
    {
      class: 'lang-switcher',
      'aria-label': t('language.ar') + ' / ' + t('language.en'),
      'on:change': async (e) => {
        await setLocale(e.target.value);
        notifyInfo(t('notifications.language_changed'));
        window.dispatchEvent(new CustomEvent('q:locale-changed'));
      },
    },
    siteConfig.supportedLocales.map((locale) =>
      el('option', { value: locale, selected: locale === getLocale() || undefined }, t(`language.${locale}`))
    )
  );
  return select;
}
