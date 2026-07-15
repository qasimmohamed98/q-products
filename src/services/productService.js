/**
 * Data-access boundary for products. Every other layer (search, filters, pages)
 * talks to this module only — never to products.json directly. Swapping the
 * static JSON source for Firebase/Supabase/PocketBase/a REST API later means
 * rewriting only the functions below, nothing upstream.
 */
import rawProducts from '../data/products.json';

let cache = null;

async function loadAll() {
  if (cache) return cache;
  // Simulated async boundary — a real backend call would go here instead.
  cache = rawProducts;
  return cache;
}

export async function getAllProducts() {
  return loadAll();
}

export async function getProductBySlug(slug) {
  const products = await loadAll();
  return products.find((p) => p.slug === slug) || null;
}

export async function getFeaturedProducts() {
  const products = await loadAll();
  return products.filter((p) => p.featured);
}

export async function getRelatedProducts(product, limit = 4) {
  const products = await loadAll();
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      if (p.category === product.category) score += 3;
      score += p.tags.filter((tag) => product.tags.includes(tag)).length;
      score += p.platforms.filter((pl) => product.platforms.includes(pl)).length * 0.5;
      return { product: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}

export async function getProductsByCategory(category) {
  const products = await loadAll();
  return products.filter((p) => p.category === category);
}

/**
 * Product count per category, synchronous (rawProducts is a static import, not a real
 * network fetch) — used to filter empty categories out of nav/footer before render, so
 * we never link to a category tile that dead-ends in "no products yet".
 */
export function getCategoryCountsSync() {
  const counts = {};
  for (const p of rawProducts) counts[p.category] = (counts[p.category] || 0) + 1;
  return counts;
}

/** Every product's version history, flattened and sorted newest-first, for the site-wide changelog page. */
export async function getChangelogEntries() {
  const products = await loadAll();
  return products
    .flatMap((p) => (p.versions || []).map((v) => ({ ...v, product: p })))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

/** Every product's FAQ list, grouped per product, for the site-wide support page. */
export async function getAllProductFaqs() {
  const products = await loadAll();
  return products.filter((p) => p.faqs?.length).map((p) => ({ product: p, faqs: p.faqs }));
}
