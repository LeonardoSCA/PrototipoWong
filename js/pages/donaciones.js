import { loadConfig, loadProducts } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { ICON } from '../icons.js';
import { renderProductGrid, paginateList, renderPagination, bindProductGridAdd } from '../catalog-shared.js';

async function init() {
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'donaciones' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  const list = catalog.products.filter((p) => p.donationEligible);
  let page = 1;

  document.getElementById('donationCount').textContent = `${list.length} productos elegibles en catálogo`;
  document.getElementById('donationEligibleCount').textContent = String(list.length);
  document.getElementById('legendDonationIcon').innerHTML = ICON.gift;

  const refresh = () => {
    const { items, totalPages, page: safePage, total } = paginateList(list, page);
    page = safePage;
    document.getElementById('donationPageMeta').textContent = `Página ${page} de ${totalPages} · ${total} ítems`;
    renderProductGrid(items, 'donationGrid');
    renderPagination({
      page,
      totalPages,
      rootId: 'donationPagination',
      onPage: (p) => {
        page = p;
        refresh();
        document.getElementById('donationGrid')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
    });
  };

  bindProductGridAdd(document);
  refresh();
  mountChatWidget();
}

init().catch(console.error);