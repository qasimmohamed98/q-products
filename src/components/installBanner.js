import { el } from '../utils/dom.js';
import { t } from '../core/i18n.js';
import { promptInstall, onInstallAvailable, isStandalone, isIosSafari } from '../core/pwa.js';
import { notifySuccess } from '../core/notifications.js';
import { storage } from '../core/storage.js';

const DISMISS_KEY = 'q.installBannerDismissed';

// Takes a getter (not the element itself) because the caller builds this
// button *while* constructing the banner element — the banner variable
// isn't assigned yet at that point, only readable later once clicked.
function dismissBtn(getBanner) {
  return el(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      'on:click': () => {
        storage.set(DISMISS_KEY, true);
        getBanner().remove();
      },
    },
    t('pwa.install_dismiss')
  );
}

export function mountInstallBanner() {
  if (isStandalone() || storage.get(DISMISS_KEY)) return;

  // iOS Safari has no beforeinstallprompt API at all — the only install path
  // is the user manually using Share -> Add to Home Screen, so show static
  // instructions immediately instead of waiting for an event that never fires.
  if (isIosSafari()) {
    const banner = el('div', { class: 'install-banner slide-in', role: 'dialog', 'aria-label': t('pwa.install_title') }, [
      el('div', { class: 'install-banner__text' }, [
        el('strong', {}, t('pwa.install_title')),
        el('p', {}, t('pwa.ios_install_body')),
      ]),
      el('div', { class: 'install-banner__actions' }, [dismissBtn(() => banner)]),
    ]);
    document.body.append(banner);
    return;
  }

  onInstallAvailable(() => {
    const banner = el('div', { class: 'install-banner slide-in', role: 'dialog', 'aria-label': t('pwa.install_title') }, [
      el('div', { class: 'install-banner__text' }, [
        el('strong', {}, t('pwa.install_title')),
        el('p', {}, t('pwa.install_body')),
      ]),
      el('div', { class: 'install-banner__actions' }, [
        el(
          'button',
          {
            class: 'btn btn--primary',
            type: 'button',
            'on:click': async () => {
              const { outcome } = await promptInstall();
              if (outcome === 'accepted') notifySuccess(t('pwa.install_cta'));
              banner.remove();
            },
          },
          t('pwa.install_cta')
        ),
        dismissBtn(() => banner),
      ]),
    ]);
    document.body.append(banner);
  });
}
