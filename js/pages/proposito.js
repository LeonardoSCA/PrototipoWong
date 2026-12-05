import { loadConfig, loadProducts, loadOrganizations, formatMoney } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { productCardHtml } from '../catalog-ui.js';
import {
  renderProductGrid,
  paginateList,
  renderPagination,
  bindProductGridAdd,
} from '../catalog-shared.js';
import { isConsciousProduct } from '../conscious-catalog.js';
import { getPurchaseImpact, getSessionRole } from '../storage.js';
import { ICON } from '../icons.js';
import { bindDonationTooltips } from '../product-view.js';
import { ensureDemoImpactData } from '../demo-data.js';
import { renderDonutChart, renderSimpleBars, COLORS } from '../charts.js';

function renderImpact() {
  const data = getPurchaseImpact();
  const t = data.totals || {};

  document.getElementById('impactStats').innerHTML = `
    <article class="donation-impact__card"><p class="donation-impact__value">${t.consciousCount ?? 0}</p><p class="donation-impact__label">Ítems Consume Consciente</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${formatMoney(t.savings ?? 0)}</p><p class="donation-impact__label">Ahorro estimado</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${data.orders.length}</p><p class="donation-impact__label">Pedidos con registro</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${t.donationEligibleUnits ?? 0}</p><p class="donation-impact__label">Unid. elegibles donación</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${t.estimatedKgAvoided ?? 0} kg</p><p class="donation-impact__label">Desperdicio evitado (est.)</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">${t.donationOptInOrders ?? 0}</p><p class="donation-impact__label">Pedidos con donación activada</p></article>`;

  const adminPanel = document.getElementById('impactAdminPanel');
  const adminView = data.adminStoreView;
  if (adminPanel && getSessionRole() === 'admin' && adminView) {
    adminPanel.hidden = false;
    adminPanel.innerHTML = `
      <h3 class="impact-admin-panel__title">${adminView.title}</h3>
      <div class="donation-impact donation-impact--inline">
        ${(adminView.kpis || [])
          .map(
            (k) =>
              `<article class="donation-impact__card"><p class="donation-impact__value">${k.value}</p><p class="donation-impact__label">${k.label}</p></article>`
          )
          .join('')}
      </div>`;
  }

  const hist = document.getElementById('impactHistory');
  if (!data.orders.length) {
    hist.innerHTML =
      '<p class="empty-state">Aún no hay compras registradas. Explora la sección <a href="#consume-consciente">Consume Consciente</a> más abajo.</p>';
    return;
  }
  hist.innerHTML = data.orders
    .map((o) => {
      const lines =
        o.lines?.length > 0
          ? `<ul class="purpose-history-lines">${o.lines.map((l) => `<li>${l.name} × ${l.qty}${l.savings ? ` · ahorro ${formatMoney(l.savings)}` : ''}</li>`).join('')}</ul>`
          : '';
      const flags = [
        o.consciousCount ? `${o.consciousCount} Consume Consciente` : null,
        o.donationEligibleCount ? `${o.donationEligibleCount} elegibles donación` : null,
        o.donationOptIn ? 'Donación activada en carrito' : null,
      ]
        .filter(Boolean)
        .join(' · ');
      return `
    <article class="purpose-history-row">
      <div class="purpose-history-row__head">
        <strong>${o.orderId}</strong>
        <span>${new Date(o.at).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      </div>
      <p class="purpose-history-row__meta">Total ${formatMoney(o.total)} · Ahorro ${formatMoney(o.savings)}${flags ? ` · ${flags}` : ''}</p>
      ${lines}
    </article>`;
    })
    .join('');

  renderImpactCharts(data);
}

function renderImpactCharts(data) {
  const savingsEl = document.getElementById('chartImpactSavings');
  const mixEl = document.getElementById('chartImpactMix');
  if (!savingsEl || !mixEl || !data.orders?.length) return;

  const labels = data.orders.slice(0, 6).map((o) => {
    const d = new Date(o.at);
    return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  });
  const savings = data.orders.slice(0, 6).map((o) => o.savings || 0);
  renderSimpleBars(savingsEl, labels.reverse(), savings.reverse(), COLORS.discount);

  const t = data.totals || {};
  renderDonutChart(
    mixEl,
    [
      { id: 'sold', label: 'Consume Consciente (uds.)', value: t.consciousCount || 0, color: COLORS.discount },
      { id: 'donation', label: 'Elegibles donación (uds.)', value: t.donationEligibleUnits || 0, color: COLORS.donation },
    ],
    { centerLabel: 'unidades', valueUnit: '' }
  );
}

function renderConsciousGrid(catalog) {
  const list = catalog.products.filter(isConsciousProduct);
  document.getElementById('consciousIntro').textContent = `${list.length} productos con descuento disponibles hoy`;
  const grid = document.getElementById('consciousGrid');
  grid.innerHTML = list.map((p) => productCardHtml(p, formatMoney)).join('');
  bindDonationTooltips(grid);
}

function setupDonationCatalog(catalog) {
  const list = catalog.products.filter((p) => p.donationEligible);
  let page = 1;

  document.getElementById('donationKpis').innerHTML = `
    <article class="donation-impact__card"><p class="donation-impact__value">${list.length}</p><p class="donation-impact__label">Elegibles hoy en catálogo</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">24</p><p class="donation-impact__label">Comedores en red</p></article>
    <article class="donation-impact__card"><p class="donation-impact__value">128 kg</p><p class="donation-impact__label">Donados este mes</p></article>`;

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
        document.getElementById('donacion')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    });
  };

  refresh();
}

function renderAllies(orgData) {
  const grid = document.getElementById('allyGrid');
  if (!grid) return;
  grid.innerHTML = (orgData.organizations || [])
    .map(
      (org) => `
    <article class="ally-card">
      ${
        org.imageUrl
          ? `<div class="ally-card__media"><img src="${org.imageUrl}" alt="${org.name}" loading="lazy" /></div>`
          : `<div class="ally-card__logo">${org.logoText || org.name.slice(0, 2).toUpperCase()}</div>`
      }
      <div class="ally-card__body">
        <h3 class="ally-card__name">${org.name}</h3>
        <p class="ally-card__type">${org.type}</p>
        <p class="ally-card__desc">${org.description}</p>
        <dl class="ally-card__facts">
          <div><dt>Ámbito</dt><dd>${org.scope}</dd></div>
          <div><dt>Vínculo Wong</dt><dd>${org.publicLinkLabel || 'Entregas coordinadas bajo estándares de calidad.'}</dd></div>
        </dl>
        ${
          org.websiteUrl
            ? `<a class="ally-card__website btn btn--secondary btn--sm" href="${org.websiteUrl}" target="_blank" rel="noopener noreferrer">Visitar sitio · ${org.websiteLabel || org.name}</a>`
            : ''
        }
      </div>
    </article>`
    )
    .join('');
}

const PURPOSE_SCROLL_OFFSET = 96;
let purposeScrollAnim = null;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function smoothScrollToHash(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (purposeScrollAnim) cancelAnimationFrame(purposeScrollAnim);

  const startY = window.scrollY;
  const targetY = el.getBoundingClientRect().top + window.scrollY - PURPOSE_SCROLL_OFFSET;
  const distance = Math.max(0, targetY) - startY;
  const duration = Math.min(900, Math.max(520, Math.abs(distance) * 0.45));
  const t0 = performance.now();

  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    window.scrollTo(0, startY + distance * easeInOutCubic(p));
    if (p < 1) purposeScrollAnim = requestAnimationFrame(step);
    else purposeScrollAnim = null;
  };
  purposeScrollAnim = requestAnimationFrame(step);
}

function setupPurposeTabs() {
  const tabs = document.querySelectorAll('[data-purpose-tab]');
  const syncActive = () => {
    const hash = window.location.hash || '#mi-impacto';
    tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('href') === hash));
  };
  tabs.forEach((t) => {
    t.addEventListener('click', (e) => {
      e.preventDefault();
      const hash = t.getAttribute('href');
      if (hash) {
        history.pushState(null, '', hash);
        syncActive();
        smoothScrollToHash(hash);
      }
    });
  });
  window.addEventListener('hashchange', syncActive);
  syncActive();
}

async function init() {
  await ensureDemoImpactData();

  const [config, catalog, orgData] = await Promise.all([
    loadConfig(),
    loadProducts(),
    loadOrganizations(),
  ]);

  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'proposito' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  const legendGift = document.getElementById('purposeLegendGift');
  if (legendGift) legendGift.innerHTML = ICON.gift;

  renderImpact();
  renderConsciousGrid(catalog);
  setupDonationCatalog(catalog);
  renderAllies(orgData);

  bindProductGridAdd(document);
  setupPurposeTabs();
  mountChatWidget();

  if (window.location.hash) {
    requestAnimationFrame(() => smoothScrollToHash(window.location.hash));
  }
}

init().catch(console.error);