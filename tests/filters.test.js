import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFilters, sortProducts, defaultFilters } from '../src/core/filters.js';

const products = [
  { id: 'a', name: { en: 'Alpha' }, category: 'utilities', status: 'active', platforms: ['web'], tags: ['x'], featured: true, releaseDate: '2024-01-01' },
  { id: 'b', name: { en: 'Beta' }, category: 'games', status: 'beta', platforms: ['android'], tags: ['y'], featured: false, releaseDate: '2025-01-01' },
  { id: 'c', name: { en: 'Gamma' }, category: 'utilities', status: 'active', platforms: ['web', 'android'], tags: ['x', 'y'], featured: false, releaseDate: '2023-01-01' },
];

test('applyFilters: no-op with defaults returns all products', () => {
  const result = applyFilters(products, defaultFilters);
  assert.equal(result.length, 3);
});

test('applyFilters: filters by category', () => {
  const result = applyFilters(products, { ...defaultFilters, category: 'games' });
  assert.deepEqual(result.map((p) => p.id), ['b']);
});

test('applyFilters: filters by platform', () => {
  const result = applyFilters(products, { ...defaultFilters, platform: 'android' });
  assert.deepEqual(result.map((p) => p.id).sort(), ['b', 'c']);
});

test('applyFilters: featuredOnly excludes non-featured', () => {
  const result = applyFilters(products, { ...defaultFilters, featuredOnly: true });
  assert.deepEqual(result.map((p) => p.id), ['a']);
});

test('sortProducts: newest sorts by releaseDate descending', () => {
  const result = sortProducts(products, 'newest');
  assert.deepEqual(result.map((p) => p.id), ['b', 'a', 'c']);
});

test('sortProducts: alphabetical sorts by English name', () => {
  const result = sortProducts(products, 'alphabetical');
  assert.deepEqual(result.map((p) => p.id), ['a', 'b', 'c']);
});

test('sortProducts: featured sorts featured products first', () => {
  const result = sortProducts(products, 'featured');
  assert.equal(result[0].id, 'a');
});
