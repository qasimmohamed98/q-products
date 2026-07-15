import { el, mount, clear } from '../utils/dom.js';
import { applySEO } from '../core/seo.js';
import { isAuthed, tryLogin, logout } from '../core/adminAuth.js';
import { getDraft, saveProduct, deleteProduct, resetDraft, exportJson, newProductTemplate } from '../core/adminDraft.js';
import { notifySuccess, notifyError, notifyInfo } from '../core/notifications.js';

function LoginView({ onSuccess }) {
  const errorEl = el('p', { class: 'admin-login__error', hidden: true });
  const passwordInput = el('input', { type: 'password', class: 'admin-login__input', placeholder: 'Password', autocomplete: 'current-password' });

  const form = el(
    'form',
    {
      class: 'admin-login__form',
      'on:submit': (e) => {
        e.preventDefault();
        if (tryLogin(passwordInput.value)) {
          onSuccess();
        } else {
          errorEl.textContent = 'Incorrect password.';
          errorEl.hidden = false;
          passwordInput.value = '';
          passwordInput.focus();
        }
      },
    },
    [
      el('h1', { class: 'admin-login__title' }, 'Admin'),
      passwordInput,
      errorEl,
      el('button', { class: 'btn btn--primary', type: 'submit' }, 'Sign in'),
    ]
  );

  return el('div', { class: 'admin-login' }, form);
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function EditorView({ root }) {
  let products = await getDraft();
  let selectedSlug = products[0]?.slug ?? null;

  const listEl = el('div', { class: 'admin-list' });
  const editorEl = el('div', { class: 'admin-editor' });

  function renderList() {
    clear(listEl);
    for (const p of products) {
      const row = el(
        'div',
        { class: `admin-list__row${p.slug === selectedSlug ? ' admin-list__row--active' : ''}` },
        [
          el(
            'button',
            {
              class: 'admin-list__select',
              type: 'button',
              'on:click': () => {
                selectedSlug = p.slug;
                renderList();
                renderEditor();
              },
            },
            [
              el('span', { class: 'admin-list__name' }, p.name?.en || p.name?.ar || p.slug),
              el('span', { class: `badge badge--${p.status}` }, p.status),
            ]
          ),
          el(
            'button',
            {
              class: 'btn btn--icon admin-list__delete',
              type: 'button',
              title: 'Delete',
              'aria-label': `Delete ${p.slug}`,
              'on:click': () => {
                if (!confirm(`Delete "${p.slug}"?`)) return;
                products = deleteProduct(p.slug);
                if (selectedSlug === p.slug) selectedSlug = products[0]?.slug ?? null;
                renderList();
                renderEditor();
                notifyInfo(`Deleted ${p.slug}`);
              },
            },
            '✕'
          ),
        ]
      );
      listEl.append(row);
    }
  }

  function renderEditor() {
    clear(editorEl);
    const product = products.find((p) => p.slug === selectedSlug);
    if (!product) {
      editorEl.append(el('p', { class: 'admin-editor__empty' }, 'Select a product, or create a new one.'));
      return;
    }

    const errorEl = el('p', { class: 'admin-editor__error', hidden: true });
    const textarea = el('textarea', { class: 'admin-editor__textarea', spellcheck: 'false' });
    textarea.value = JSON.stringify(product, null, 2);

    const saveBtn = el(
      'button',
      {
        class: 'btn btn--primary',
        type: 'button',
        'on:click': () => {
          let parsed;
          try {
            parsed = JSON.parse(textarea.value);
          } catch (err) {
            errorEl.textContent = `Invalid JSON: ${err.message}`;
            errorEl.hidden = false;
            return;
          }
          if (!parsed.slug || typeof parsed.slug !== 'string') {
            errorEl.textContent = 'Product must have a non-empty "slug" string.';
            errorEl.hidden = false;
            return;
          }
          errorEl.hidden = true;
          products = saveProduct(parsed);
          selectedSlug = parsed.slug;
          renderList();
          renderEditor();
          notifySuccess(`Saved ${parsed.slug}`);
        },
      },
      'Save'
    );

    editorEl.append(
      el('div', { class: 'admin-editor__head' }, [el('h2', {}, product.slug), saveBtn]),
      errorEl,
      textarea
    );
  }

  renderList();
  renderEditor();

  const newBtn = el(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      'on:click': () => {
        const template = newProductTemplate();
        let slug = template.slug;
        let n = 2;
        while (products.some((p) => p.slug === slug)) slug = `${template.slug}-${n++}`;
        template.slug = slug;
        template.id = slug;
        products = saveProduct(template);
        selectedSlug = slug;
        renderList();
        renderEditor();
      },
    },
    '+ New product'
  );

  const exportBtn = el(
    'button',
    { class: 'btn btn--ghost', type: 'button', 'on:click': () => downloadFile('products.json', exportJson()) },
    'Export products.json'
  );

  const copyBtn = el(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      'on:click': async () => {
        try {
          await navigator.clipboard.writeText(exportJson());
          notifySuccess('Copied to clipboard');
        } catch {
          notifyError('Clipboard unavailable — use Export instead');
        }
      },
    },
    'Copy JSON'
  );

  const resetBtn = el(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      'on:click': async () => {
        if (!confirm('Discard all local edits and reload the live product data?')) return;
        products = await resetDraft();
        selectedSlug = products[0]?.slug ?? null;
        renderList();
        renderEditor();
        notifyInfo('Draft reset to live data');
      },
    },
    'Reset to live data'
  );

  const logoutBtn = el(
    'button',
    {
      class: 'btn btn--ghost',
      type: 'button',
      'on:click': () => {
        logout();
        location.reload();
      },
    },
    'Sign out'
  );

  return el('div', { class: 'admin-shell' }, [
    el('div', { class: 'admin-toolbar' }, [
      el('div', { class: 'admin-toolbar__group' }, [newBtn, exportBtn, copyBtn, resetBtn]),
      el('div', { class: 'admin-toolbar__group' }, [logoutBtn]),
    ]),
    el('p', { class: 'admin-note' }, 'Edits here are local to this browser only. Export products.json and replace src/data/products.json, then rebuild to publish.'),
    el('div', { class: 'admin-panes' }, [listEl, editorEl]),
  ]);
}

export async function AdminPage({ root }) {
  applySEO({ title: 'Admin', path: '/admin', noindex: true });

  function renderLogin() {
    mount(root, el('div', { class: 'page page--admin' }, LoginView({ onSuccess: renderAuthed })));
  }

  async function renderAuthed() {
    mount(root, el('div', { class: 'page page--admin' }, await EditorView({ root })));
  }

  if (isAuthed()) await renderAuthed();
  else renderLogin();

  return () => {};
}
