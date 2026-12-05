import { loadConfig, loadProducts, formatMoney } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { productCardHtml } from '../catalog-ui.js';
import { bindProductGridAdd } from '../catalog-shared.js';
import { isConsciousProduct } from '../conscious-catalog.js';
import { mountChatWidget } from '../chat-widget.js';

async function init() {
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'aprovechamiento' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  const list = catalog.products.filter(isConsciousProduct);
  document.getElementById('consciousIntro').textContent = `${list.length} productos con descuento de aprovechamiento disponibles hoy.`;
  document.getElementById('consciousGrid').innerHTML = list.map((p) => productCardHtml(p, formatMoney)).join('');

  bindProductGridAdd(document);
  mountChatWidget();
}

init().catch(console.error);