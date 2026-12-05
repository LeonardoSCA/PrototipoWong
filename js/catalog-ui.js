import { productMediaMarkup, donationBadgeMarkup } from './product-view.js';
import { ICON } from './icons.js';
import { consciousPricing } from './conscious-catalog.js';

export function productCardHtml(p, formatMoney, { variant = 'grid' } = {}) {
  const cardClass = variant === 'carousel' ? 'product-card product-card--carousel' : 'product-card product-card--grid';
  const mediaBlock = `
    <div class="product-card__media">
      ${p.lastUnitsTag ? '<span class="badge badge--red">Últimas unidades</span>' : ''}
      ${p.donationEligible ? donationBadgeMarkup() : ''}
      ${productMediaMarkup(p)}
    </div>`;
  const cp = consciousPricing(p);
  const priceHtml = cp.conscious
    ? `<span class="product-card__price">${formatMoney(cp.price)} <span class="product-card__price-old">${formatMoney(cp.originalPrice)}</span></span><span class="badge badge--red">−${cp.discountPercent}% Consume Consciente</span>`
    : `<span class="product-card__price">${formatMoney(p.price)}</span>`;
  const bodyMeta = `
      <span class="product-card__category">${p.category}</span>
      <span class="product-card__name">${p.name}</span>
      ${priceHtml}`;

  if (variant === 'carousel') {
    return `
  <a class="${cardClass}" href="producto.html?id=${encodeURIComponent(p.id)}">
    ${mediaBlock}
    <div class="product-card__body">
      ${bodyMeta}
      <span class="btn btn--primary btn--block product-card__cta">Ver</span>
    </div>
  </a>`;
  }

  const donationFlag = p.donationEligible ? '1' : '0';
  const consciousFlag = cp.conscious ? '1' : '0';
  const cartPrice = cp.conscious ? cp.price : p.price;
  const originalAttr = cp.originalPrice ? ` data-original="${cp.originalPrice}"` : '';
  return `
  <article class="${cardClass}">
    <a class="product-card__link" href="producto.html?id=${encodeURIComponent(p.id)}">
      ${mediaBlock}
      <div class="product-card__body product-card__body--link">
        ${bodyMeta}
      </div>
    </a>
    <div class="product-card__actions">
      <button type="button" class="btn btn--primary btn--block product-card__add"
        data-id="${p.id}"
        data-name="${p.name.replace(/"/g, '&quot;')}"
        data-price="${cartPrice}"
        data-donation="${donationFlag}"
        data-conscious="${consciousFlag}"${originalAttr}
        aria-label="Agregar ${p.name} al carrito">Agregar</button>
    </div>
  </article>`;
}

export function bindCarousel(root, { autoplayMs = 5500 } = {}) {
  const viewport = root.querySelector('.product-carousel__viewport') || root;
  const track = root.querySelector('.product-carousel__track');
  const prev = root.querySelector('[data-carousel-prev]');
  const next = root.querySelector('[data-carousel-next]');
  if (!track) return;

  const scrollStep = () => Math.min((viewport.clientWidth || track.clientWidth) * 0.85, 320);

  if (prev && !prev.innerHTML.trim()) prev.innerHTML = ICON.chevronLeft;
  if (next && !next.innerHTML.trim()) next.innerHTML = ICON.chevronRight;

  const scrollTarget = viewport.classList?.contains('product-carousel__viewport') ? viewport : track;
  const scrollNext = () => {
    const max = scrollTarget.scrollWidth - scrollTarget.clientWidth;
    if (max <= 0) return;
    if (scrollTarget.scrollLeft >= max - 4) {
      scrollTarget.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      scrollTarget.scrollBy({ left: scrollStep(), behavior: 'smooth' });
    }
  };

  prev?.addEventListener('click', () => scrollTarget.scrollBy({ left: -scrollStep(), behavior: 'smooth' }));
  next?.addEventListener('click', () => scrollNext());

  let timer = null;
  const stopAutoplay = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const startAutoplay = () => {
    stopAutoplay();
    if (!autoplayMs || track.children.length <= 1) return;
    timer = setInterval(scrollNext, autoplayMs);
  };

  startAutoplay();
  root.addEventListener('mouseenter', stopAutoplay);
  root.addEventListener('mouseleave', startAutoplay);
  root.addEventListener('focusin', stopAutoplay);
  root.addEventListener('focusout', startAutoplay);
}

export function renderCategoryChips(categories, activeCategory, onSelect) {
  const chips = ['Todas', ...categories];
  const container = document.getElementById('categoryChips');
  if (!container) return;

  container.innerHTML = chips
    .map((cat) => {
      const value = cat === 'Todas' ? '' : cat;
      const active = (activeCategory || '') === value ? ' is-active' : '';
      return `<button type="button" class="category-chip${active}" data-category="${value}">${cat}</button>`;
    })
    .join('');

  container.querySelectorAll('.category-chip').forEach((btn) => {
    btn.addEventListener('click', () => onSelect(btn.dataset.category || ''));
  });
}

export function uniqueCategories(products) {
  return [...new Set(products.map((p) => p.category))].sort();
}