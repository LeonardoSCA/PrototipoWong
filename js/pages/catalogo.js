import { loadConfig, loadProducts, formatMoney, findProductById } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { ICON } from '../icons.js';
import {
  productCardHtml,
  bindCarousel,
  renderCategoryChips,
  uniqueCategories,
} from '../catalog-ui.js';
import { productMediaMarkup } from '../product-view.js';

function filterProducts(products, { query, category, donationOnly }) {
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

function renderGrid(products, list) {
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptySearch');
  if (!list.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  grid.innerHTML = list.map((p) => productCardHtml(p, formatMoney)).join('');
}

function renderCarouselSection(catalog) {
  const track = document.getElementById('carouselTrack');
  const root = document.getElementById('productCarousel');
  if (!track || !root) return;

  const ids = catalog.carouselProductIds || [];
  const items = ids
    .map((id) => findProductById(catalog.products, id))
    .filter(Boolean);

  track.innerHTML = items.map((p) => productCardHtml(p, formatMoney, { variant: 'carousel' })).join('');
  bindCarousel(root);
}

async function init() {
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'inicio' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  document.getElementById('trustIconWrap')?.insertAdjacentHTML('afterbegin', ICON.shield);
  document.getElementById('catalogLegendIcon')?.insertAdjacentHTML('afterbegin', ICON.gift);

  const banner = catalog.featuredBanner;
  document.getElementById('heroTitle').textContent = banner.title;
  document.getElementById('heroSubtitle').textContent = banner.subtitle;
  const featId = banner.featuredId || 'aceite-oliva';
  document.getElementById('heroCta').href = `producto.html?id=${featId}`;
  const featured = findProductById(catalog.products, featId);
  const heroVisual = document.getElementById('heroVisual');
  if (heroVisual) {
    heroVisual.innerHTML = featured ? productMediaMarkup(featured, { className: 'hero-banner__img' }) : '';
  }

  renderCarouselSection(catalog);

  let category = '';
  if (window.location.hash === '#categorias') {
    setTimeout(() => document.getElementById('categorias')?.scrollIntoView({ behavior: 'smooth' }), 300);
  }

  const categories = uniqueCategories(catalog.products);
  const refresh = (query = '') => {
    const list = filterProducts(catalog.products, { query, category, donationOnly: false });
    document.getElementById('productCount').textContent = `${list.length} productos`;
    renderGrid(catalog.products, list);
  };

  const onCategoryChange = (cat) => {
    category = cat;
    renderCategoryChips(categories, category, onCategoryChange);
    refresh(document.getElementById('globalSearch')?.value || '');
  };

  renderCategoryChips(categories, category, onCategoryChange);
  refresh('');
  document.getElementById('globalSearch')?.addEventListener('input', (e) => refresh(e.target.value));

  mountChatWidget();
}

init().catch(console.error);