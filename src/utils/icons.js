/**
 * Small hand-authored line-icon set (no icon font/library) so UI chrome
 * (buttons, toasts, theme/search controls) reads as one consistent visual
 * system instead of mismatched platform emoji. Per-product glyphs in
 * products.json (📝🔄🔐...) are deliberate brand marks and stay as-is —
 * this set is only for interface chrome.
 */
const PATHS = {
  'external-link': '<path d="M14 3h7v7"/><path d="M21 3 10 14"/><path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h6"/>',
  'code': '<path d="m9 18-6-6 6-6"/><path d="m15 6 6 6-6 6"/>',
  'book': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  'play': '<polygon points="6,4 20,12 6,20"/>',
  'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5 15.4 17.5"/><path d="M15.4 6.5 8.6 10.5"/>',
  'link': '<path d="M9 17H7a5 5 0 0 1 0-10h2"/><path d="M15 7h2a5 5 0 0 1 0 10h-2"/><path d="M8 12h8"/>',
  'download': '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  'search': '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  'x-circle': '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6"/><path d="m15 9-6 6"/>',
  'alert-triangle': '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
  'info-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01"/><path d="M11 11.5h1v5h1"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};

export function iconSvg(name, { size = 18, strokeWidth = 2 } = {}) {
  const inner = PATHS[name] || '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}
