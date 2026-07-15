export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

// Deployed under a subpath (see vite.config.js `base`) — every root-relative
// href/src written throughout the app (e.g. '/product/x', '/icons/foo.png')
// is authored base-less, so it's resolved against the real deployed prefix
// here, in the one place every element passes through. '//', 'https://',
// 'mailto:', '#anchor' etc. are left untouched (only one leading '/' matches).
const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, '');

function resolveUrl(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? BASE_URL + value : value;
}

/** Creates an element with attributes, children, and optional event listeners (on:click, etc). */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key.startsWith('on:')) {
      node.addEventListener(key.slice(3), value);
    } else if (key === 'class') {
      node.className = value;
    } else if (key === 'html') {
      node.innerHTML = value;
    } else if (key === 'dataset') {
      Object.assign(node.dataset, value);
    } else if (key === 'href' || key === 'src') {
      node.setAttribute(key, resolveUrl(value));
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function mount(root, node) {
  clear(root);
  root.append(node);
}
