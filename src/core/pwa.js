import { notifyInfo } from './notifications.js';
import { t } from './i18n.js';

let deferredPrompt = null;
const installListeners = new Set();

export function onInstallAvailable(fn) {
  installListeners.add(fn);
  return () => installListeners.delete(fn);
}

export function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

/**
 * iOS Safari never fires `beforeinstallprompt` — there is no programmatic
 * install API there at all. The only path is the user manually tapping
 * Share -> "Add to Home Screen", so the UI has to detect this platform and
 * show instructions instead of an install button.
 */
export function isIosSafari() {
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export async function promptInstall() {
  if (!deferredPrompt) return { outcome: 'unavailable' };
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  return choice;
}

export function initPWA() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isStandalone()) installListeners.forEach((fn) => fn());
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
  });

  window.addEventListener('online', () => notifyInfo(t('notifications.back_online')));
  window.addEventListener('offline', () => notifyInfo(t('notifications.offline')));

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
        /* offline-first is best-effort; ignore registration failures */
      });
    });
  }
}
