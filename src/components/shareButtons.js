import { el } from '../utils/dom.js';
import { t } from '../core/i18n.js';
import { notifySuccess } from '../core/notifications.js';
import { siteConfig } from '../data/config.js';
import { iconSvg } from '../utils/icons.js';

/**
 * A single share control instead of two separate "Share" and "Copy Link"
 * buttons doing overlapping jobs: uses the native share sheet where
 * available, and falls back to copying the link where it isn't — one
 * button, one clear action either way.
 */
export function ShareButton({ title, path }) {
  const url = `${siteConfig.url}${path}`;

  return el(
    'button',
    {
      class: 'btn btn--icon',
      type: 'button',
      title: t('actions.share'),
      'aria-label': t('actions.share'),
      'on:click': async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title, url });
            return;
          } catch {
            /* user cancelled the native share sheet — fall through to copy */
          }
        }
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          /* clipboard API unavailable — ignore */
        }
        notifySuccess(t('notifications.link_copied'));
      },
    },
    el('span', { html: iconSvg('share', { size: 17 }) })
  );
}
