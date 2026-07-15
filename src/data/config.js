/** Central site configuration. Change these values to re-brand the whole platform. */
export const siteConfig = {
  name: 'Q Products',
  shortName: 'Q Products',
  tagline: {
    ar: 'منصة Q لعرض المنتجات الرقمية',
    en: 'The Q platform for digital products',
  },
  description: {
    ar: 'منصة احترافية تعرض منتجات Q الرقمية عبر مختلف الأنظمة، بأداء عالٍ ودعم كامل للعمل بدون اتصال.',
    en: 'A professional platform showcasing Q digital products across platforms, built for speed and offline use.',
  },
  url: 'https://qasimmohamed98.github.io/q-products',
  // Single brand-true palette — light, near-black ink, one confident blue accent — no light/dark toggle.
  themeColor: '#ffffff',
  brand: {
    primary: '#0559d6',
    secondary: '#14171a',
  },
  social: {
    twitter: '@qproducts',
    github: 'https://github.com/q-products',
  },
  defaultLocale: 'ar',
  supportedLocales: ['ar', 'en'],
  // Gate for /admin. This runs entirely in the browser — it deters casual access,
  // not a determined visitor with devtools. Not a substitute for real auth. Change
  // before sharing the /admin URL with anyone.
  admin: {
    password: 'q-admin-2026',
  },
};
