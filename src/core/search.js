/** Lightweight, instant, multi-field product search — no external search library. */
function buildHaystack(product, locale) {
  return [
    product.name?.[locale],
    product.name?.ar,
    product.name?.en,
    product.tagline?.[locale],
    product.description?.[locale],
    product.category,
    ...(product.tags || []),
    product.status,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function searchProducts(products, query, locale) {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  const terms = q.split(/\s+/);
  return products.filter((product) => {
    const haystack = buildHaystack(product, locale);
    return terms.every((term) => haystack.includes(term));
  });
}
