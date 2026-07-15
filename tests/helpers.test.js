import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, escapeHtml, uniq } from '../src/utils/helpers.js';

test('slugify: lowercases, trims, and dashes spaces', () => {
  assert.equal(slugify('  Q Notes App  '), 'q-notes-app');
});

test('slugify: strips punctuation', () => {
  assert.equal(slugify("Q's Notes & Tools!"), 'qs-notes-tools');
});

test('escapeHtml: escapes special characters', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('uniq: removes duplicates while preserving order', () => {
  assert.deepEqual(uniq(['a', 'b', 'a', 'c', 'b']), ['a', 'b', 'c']);
});
