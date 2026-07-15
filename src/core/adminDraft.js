/**
 * Editable draft of the product catalog, held in localStorage. Separate from
 * src/services/productService.js on purpose: the public site always reads the
 * real products.json, so editing here never affects what visitors see until
 * someone exports the draft and replaces products.json by hand.
 */
import { storage } from './storage.js';
import { getAllProducts } from '../services/productService.js';

const DRAFT_KEY = 'q.admin.draftProducts';

let draft = null;

export async function getDraft() {
  if (draft) return draft;
  const saved = storage.get(DRAFT_KEY);
  if (saved) {
    draft = saved;
    return draft;
  }
  const live = await getAllProducts();
  draft = structuredClone(live);
  storage.set(DRAFT_KEY, draft);
  return draft;
}

function persist() {
  storage.set(DRAFT_KEY, draft);
}

/** Upserts by slug. Returns the updated draft. */
export function saveProduct(product) {
  if (!draft) throw new Error('Draft not loaded — call getDraft() first.');
  const i = draft.findIndex((p) => p.slug === product.slug);
  if (i === -1) draft.push(product);
  else draft[i] = product;
  persist();
  return draft;
}

export function deleteProduct(slug) {
  if (!draft) throw new Error('Draft not loaded — call getDraft() first.');
  draft = draft.filter((p) => p.slug !== slug);
  persist();
  return draft;
}

export async function resetDraft() {
  storage.remove(DRAFT_KEY);
  draft = null;
  return getDraft();
}

export function exportJson() {
  return JSON.stringify(draft ?? [], null, 2);
}

/** Minimal template for "+ New product" — enough valid shape to save immediately, everything else added by editing the JSON. */
export function newProductTemplate() {
  return {
    id: 'new-product',
    slug: 'new-product',
    name: { ar: 'منتج جديد', en: 'New product' },
    tagline: { ar: '', en: '' },
    description: { ar: '', en: '' },
    category: 'productivity',
    tags: [],
    platforms: [],
    status: 'coming-soon',
    featured: false,
    releaseDate: new Date().toISOString().slice(0, 10),
    updatedDate: new Date().toISOString().slice(0, 10),
    icon: '📦',
    color: '#0559d6',
    gallery: [],
    screenshots: [],
    features: [],
    versions: [],
  };
}
