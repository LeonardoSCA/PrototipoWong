import { loadConfig, formatMoney } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { getPurchaseImpact } from '../storage.js';

async function init() {
  const config = await loadConfig();
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'impacto' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  const data = getPurchaseImpact();
  document.getElementById('impactStats').innerHTML = `
    <article class="donation-impact__card"><p class="donation-impact__value">${data.totals.consciousCount}</p><p class="donation-impact__label">Productos aprovechamiento comprados</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${formatMoney(data.totals.savings)}</p><p class="donation-impact__label">Ahorro estimado</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${data.orders.length}</p><p class="donation-impact__label">Pedidos registrados</p></article>`;

  const hist = document.getElementById('impactHistory');
  if (!data.orders.length) {
    hist.innerHTML = '<p class="empty-state">Aún no hay compras de aprovechamiento completadas. Visita <a href="aprovechamiento.html">Consume Consciente</a>.</p>';
    return;
  }
  hist.innerHTML = data.orders
    .map(
      (o) => `
    <article style="padding:0.75rem 0;border-bottom:1px solid var(--wong-border);font-size:0.875rem">
      <strong>${o.orderId}</strong> · ${new Date(o.at).toLocaleDateString('es-PE')}<br/>
      ${o.consciousCount} ítems · Ahorro ${formatMoney(o.savings)}
    </article>`
    )
    .join('');
}

init().catch(console.error);