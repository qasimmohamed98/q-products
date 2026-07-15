import { el } from '../utils/dom.js';
import { t, setLocale, getLocale } from '../core/i18n.js';
import { siteConfig } from '../data/config.js';
import { LanguageSwitcher } from './languageSwitcher.js';
import { promptInstall, onInstallAvailable, isStandalone } from '../core/pwa.js';
import { notifySuccess, notifyInfo } from '../core/notifications.js';
import { iconSvg } from '../utils/icons.js';

function installButton() {
  return el(
    'button',
    {
      class: 'btn btn--primary install-btn',
      type: 'button',
      hidden: true,
      'on:click': async () => {
        const { outcome } = await promptInstall();
        if (outcome === 'accepted') notifySuccess(t('pwa.install_cta'));
      },
    },
    [el('span', { html: iconSvg('download', { size: 16 }) }), t('actions.install_app')]
  );
}

export function Header() {
  const installBtn = installButton();

  if (!isStandalone()) {
    onInstallAvailable(() => {
      installBtn.hidden = false;
    });
  }

  return el('header', { class: 'site-header' }, [
    el('div', { class: 'site-header__inner container' }, [
      el('a', { href: '/', class: 'site-header__logo' }, [
        el('img', { src: '/icons/icon-72x72.png', width: '32', height: '32', alt: '', class: 'site-header__logo-img' }),
        el('span', {}, siteConfig.name),
      ]),
      el('nav', { class: 'site-header__nav', 'aria-label': t('nav.products') }, [
        // Logo already links home, so the only distinct nav destination is
        // the products catalog — avoids a "Home" link next to "Products"
        // that both point at the same page.
        el('a', { href: '/products' }, t('nav.products')),
      ]),
      el('div', { class: 'site-header__actions' }, [
        installBtn,
        el('div', { class: 'site-header__controls' }, [LanguageSwitcher()]),
      ]),
    ]),
  ]);
}

/**
 * Wires up event listeners on an *existing* header (e.g. one that arrived
 * as prerendered static HTML) instead of rebuilding it. Rebuilding would
 * remove and re-insert the header's DOM nodes, which measurably shifts the
 * rest of the layout (see main.js for the full explanation) — attaching
 * listeners to nodes already in place costs zero layout shift.
 */
export function hydrateHeader(headerEl) {
  const installBtn = headerEl.querySelector('.install-btn');
  if (installBtn && !isStandalone()) {
    installBtn.addEventListener('click', async () => {
      const { outcome } = await promptInstall();
      if (outcome === 'accepted') notifySuccess(t('pwa.install_cta'));
    });
    onInstallAvailable(() => {
      installBtn.hidden = false;
    });
  }

  const langSelect = headerEl.querySelector('.lang-switcher');
  if (langSelect) {
    langSelect.value = getLocale();
    langSelect.addEventListener('change', async (e) => {
      await setLocale(e.target.value);
      notifyInfo(t('notifications.language_changed'));
      window.dispatchEvent(new CustomEvent('q:locale-changed'));
    });
  }
}
