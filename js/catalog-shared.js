import { formatMoney } from './api.js';
import { productCardHtml } from './catalog-ui.js';
import { addCartItem } from './storage.js';
import { showCartToast, updateCartBadge } from './cart-ui.js';
import { bindDonationTooltips } from './product-view.js';

export const CATALOG_PAGE_SIZE = 12;

export function filterProducts(products, { query, category, donationOnly }) {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    if (donationOnly && !p.donationEligible) return false;
    if (category && p.category !== category) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q))
    );
  });
}

export function paginateList(list, page, pageSize = CATALOG_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    page: safePage,
    totalPages,
    items: list.slice(start, start + pageSize),
    total: list.length,
  };
}

export function renderProductGrid(list, gridId = 'productGrid') {
  const grid = document.getElementById(gridId);
  const empty = document.getElementById('emptySearch');
  if (!grid) return;
  if (!list.length) {
    grid.innerHTML = '';
    if (empty) empty.hidden = false;
    return;
  }
  if (empty) empty.hidden = true;
  grid.innerHTML = list.map((p) => productCardHtml(p, formatMoney)).join('');
  bindDonationTooltips(grid);
}

export function renderPagination({ page, totalPages, onPage, rootId = 'catalogPagination' }) {
  const root = document.getElementById(rootId);
  if (!root) return;
  if (totalPages <= 1) {
    root.innerHTML = '';
    root.hidden = true;
    return;
  }
  root.hidden = false;
  const prevDisabled = page <= 1 ? ' disabled' : '';
  const nextDisabled = page >= totalPages ? ' disabled' : '';
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .map(
      (n) =>
        `<button type="button" class="catalog-pagination__page${n === page ? ' is-active' : ''}" data-page="${n}"${n === page ? ' aria-current="page"' : ''}>${n}</button>`
    )
    .join('');
  root.innerHTML = `
    <button type="button" class="catalog-pagination__nav" data-page="prev"${prevDisabled} aria-label="Página anterior">‹</button>
    <div class="catalog-pagination__pages">${pages}</div>
    <button type="button" class="catalog-pagination__nav" data-page="next"${nextDisabled} aria-label="Página siguiente">›</button>`;
  root.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const dir = btn.dataset.page;
      if (dir === 'prev') onPage(page - 1);
      else if (dir === 'next') onPage(page + 1);
      else onPage(Number(dir));
    });
  });
}

export function bindProductGridAdd(root = document) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('.product-card__add');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    addCartItem({
      id: btn.dataset.id,
      name: btn.dataset.name,
      price: btn.dataset.price,
      donationEligible: btn.dataset.donation === '1',
      conscious: btn.dataset.conscious === '1',
      originalPrice: btn.dataset.original ? Number(btn.dataset.original) : null,
    });
    updateCartBadge();
    showCartToast('Producto agregado al carrito');
  });
}

export { formatMoney };