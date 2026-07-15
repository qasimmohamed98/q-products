import { storage } from './storage.js';
import { STORAGE_KEYS } from '../data/constants.js';
import { siteConfig } from '../data/config.js';

const dictionaries = new Map();
const listeners = new Set();
let currentLocale = null;

async function loadDictionary(locale) {
  if (dictionaries.has(locale)) return dictionaries.get(locale);
  const mod = await import(`../data/lang/${locale}.json`);
  const dict = mod.default ?? mod;
  dictionaries.set(locale, dict);
  return dict;
}

function resolvePreferredLocale() {
  const saved = storage.get(STORAGE_KEYS.LOCALE);
  if (saved && siteConfig.supportedLocales.includes(saved)) return saved;
  const nav = (navigator.language || '').slice(0, 2);
  if (siteConfig.supportedLocales.includes(nav)) return nav;
  return siteConfig.defaultLocale;
}

export function t(path, vars = {}) {
  const dict = dictionaries.get(currentLocale) || {};
  const value = path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), dict);
  if (value == null) return path;
  return Object.entries(vars).reduce((str, [k, v]) => str.replace(`{${k}}`, v), value);
}

export function getLocale() {
  return currentLocale;
}

export function getDirection() {
  const dict = dictionaries.get(currentLocale);
  return dict?.meta?.dir || 'ltr';
}

export async function setLocale(locale) {
  if (!siteConfig.supportedLocales.includes(locale)) return;
  await loadDictionary(locale);
  currentLocale = locale;
  storage.set(STORAGE_KEYS.LOCALE, locale);
  applyToDocument();
  listeners.forEach((fn) => fn(locale));
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function applyToDocument() {
  const dir = getDirection();
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = dir;
}

export async function initI18n() {
  const locale = resolvePreferredLocale();
  await loadDictionary(locale);
  currentLocale = locale;
  applyToDocument();
  return locale;
}
