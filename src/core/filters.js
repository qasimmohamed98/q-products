export const defaultFilters = {
  category: 'all',
  status: 'all',
  platform: 'all',
  tag: 'all',
  featuredOnly: false,
  sort: 'featured',
};

export function applyFilters(products, filters) {
  let result = products.filter((p) => {
    if (filters.category !== 'all' && p.category !== filters.category) return false;
    if (filters.status !== 'all' && p.status !== filters.status) return false;
    if (filters.platform !== 'all' && !p.platforms.includes(filters.platform)) return false;
    if (filters.tag !== 'all' && !p.tags.includes(filters.tag)) return false;
    if (filters.featuredOnly && !p.featured) return false;
    return true;
  });

  result = sortProducts(result, filters.sort);
  return result;
}

export function sortProducts(products, sort) {
  const list = [...products];
  switch (sort) {
    case 'newest':
      return list.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
    case 'alphabetical':
      return list.sort((a, b) => (a.name.en || '').localeCompare(b.name.en || ''));
    case 'featured':
    default:
      return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}
