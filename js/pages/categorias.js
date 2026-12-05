import { loadConfig, loadProducts } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { ICON } from '../icons.js';
import { renderCategoryChips, uniqueCategories } from '../catalog-ui.js';
import {
  filterProducts,
  renderProductGrid,
  paginateList,
  renderPagination,
  bindProductGridAdd,
} from '../catalog-shared.js';

async function init() {
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'categorias' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();
  document.getElementById('catalogLegendIcon')?.insertAdjacentHTML('afterbegin', ICON.gift);

  let category = '';
  let page = 1;
  const categories = uniqueCategories(catalog.products);

  const refresh = (query = '') => {
    const filtered = filterProducts(catalog.products, { query, category, donationOnly: false });
    const { items, totalPages, page: safePage, total } = paginateList(filtered, page);
    page = safePage;
    document.getElementById('productCount').textContent = `${total} productos · Página ${page} de ${totalPages}`;
    renderProductGrid(items);
    renderPagination({ page, totalPages, onPage: (p) => {
      page = p;
      refresh(document.getElementById('globalSearch')?.value || '');
      document.getElementById('productGrid')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }});
  };

  const onCategoryChange = (cat) => {
    category = cat;
    page = 1;
    renderCategoryChips(categories, category, onCategoryChange);
    refresh(document.getElementById('globalSearch')?.value || '');
  };

  renderCategoryChips(categories, category, onCategoryChange);
  bindProductGridAdd(document);
  refresh('');
  document.getElementById('globalSearch')?.addEventListener('input', (e) => {
    page = 1;
    refresh(e.target.value);
  });

  mountChatWidget();
}

init().catch(console.error);