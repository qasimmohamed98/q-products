import { siteConfig } from '../data/config.js';

const SESSION_KEY = 'q.admin.authed';

/** Session-scoped only (not localStorage) so access doesn't survive closing the tab. */
export function isAuthed() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function tryLogin(password) {
  if (password !== siteConfig.admin.password) return false;
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* storage unavailable — auth still granted for this call, just won't persist */
  }
  return true;
}

export function logout() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* noop */
  }
}
