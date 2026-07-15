import { el } from '../utils/dom.js';
import { TOAST_TYPES } from '../data/constants.js';
import { iconSvg } from '../utils/icons.js';

const ICONS = {
  [TOAST_TYPES.SUCCESS]: 'check-circle',
  [TOAST_TYPES.ERROR]: 'x-circle',
  [TOAST_TYPES.WARNING]: 'alert-triangle',
  [TOAST_TYPES.INFO]: 'info-circle',
};

let container = null;

function ensureContainer() {
  if (container) return container;
  container = el('div', { class: 'toast-container', role: 'status', 'aria-live': 'polite' });
  document.body.append(container);
  return container;
}

export function notify(message, type = TOAST_TYPES.INFO, { duration = 4000 } = {}) {
  const root = ensureContainer();
  const toast = el('div', { class: `toast toast--${type}` }, [
    el('span', { class: 'toast__icon', 'aria-hidden': 'true', html: iconSvg(ICONS[type] || ICONS.info, { size: 18 }) }),
    el('span', { class: 'toast__message' }, message),
    el('button', {
      class: 'toast__close',
      'aria-label': 'close',
      html: iconSvg('x', { size: 14 }),
      'on:click': () => dismiss(toast),
    }),
  ]);
  root.append(toast);
  requestAnimationFrame(() => toast.classList.add('toast--visible'));

  const timer = setTimeout(() => dismiss(toast), duration);
  toast._timer = timer;
  return toast;
}

function dismiss(toast) {
  clearTimeout(toast._timer);
  toast.classList.remove('toast--visible');
  toast.classList.add('toast--leaving');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
}

export const notifySuccess = (msg, opts) => notify(msg, TOAST_TYPES.SUCCESS, opts);
export const notifyError = (msg, opts) => notify(msg, TOAST_TYPES.ERROR, opts);
export const notifyWarning = (msg, opts) => notify(msg, TOAST_TYPES.WARNING, opts);
export const notifyInfo = (msg, opts) => notify(msg, TOAST_TYPES.INFO, opts);
