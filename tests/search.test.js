import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchProducts } from '../src/core/search.js';

const products = [
  { name: { ar: 'كيو نوتس', en: 'Q Notes' }, tagline: { ar: 'دفتر ملاحظات', en: 'A notebook' }, description: { ar: '', en: 'offline first notes app' }, category: 'productivity', tags: ['notes', 'offline'], status: 'active' },
  { name: { ar: 'كيو شيفت', en: 'Q Shift' }, tagline: { ar: 'محول ملفات', en: 'File converter' }, description: { ar: '', en: 'convert files locally' }, category: 'utilities', tags: ['converter'], status: 'active' },
];

test('searchProducts: empty query returns all products', () => {
  assert.equal(searchProducts(products, '', 'en').length, 2);
});

test('searchProducts: matches by tag', () => {
  const result = searchProducts(products, 'offline', 'en');
  assert.equal(result.length, 1);
  assert.equal(result[0].name.en, 'Q Notes');
});

test('searchProducts: matches by localized name', () => {
  const result = searchProducts(products, 'شيفت', 'ar');
  assert.equal(result.length, 1);
  assert.equal(result[0].name.ar, 'كيو شيفت');
});

test('searchProducts: is case-insensitive', () => {
  const result = searchProducts(products, 'NOTES', 'en');
  assert.equal(result.length, 1);
});

test('searchProducts: multi-term query requires all terms to match', () => {
  const result = searchProducts(products, 'convert files', 'en');
  assert.equal(result.length, 1);
  assert.equal(result[0].name.en, 'Q Shift');
});

test('searchProducts: no match returns empty array', () => {
  assert.equal(searchProducts(products, 'nonexistent-term-xyz', 'en').length, 0);
});
