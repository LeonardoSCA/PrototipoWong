import { loadConfig, formatMoney } from '../api.js';
import { getLastOrder } from '../storage.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';

async function init() {
  const order = getLastOrder();
  if (!order) {
    window.location.href = 'inicio.html';
    return;
  }
  const config = await loadConfig();
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'carrito' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  document.getElementById('orderId').textContent = order.id;
  document.getElementById('orderTotal').textContent = formatMoney(order.total);
  document.getElementById('orderEmail').textContent = config.auth.client.displayName
    ? `${config.auth.client.displayName.split(' ')[0].toLowerCase()}@correo.com`
    : 'tu correo';

  const lines = order.items
    .map((i) => `<div class="order-line"><span>${i.name} × ${i.qty}</span><span>${formatMoney(i.price * i.qty)}</span></div>`)
    .join('');
  document.getElementById('summaryLines').innerHTML = lines;
}

init().catch(console.error);