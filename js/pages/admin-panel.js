import { loadAdminAnalytics } from '../api.js';
import { ICON } from '../icons.js';
import { setupAdminChrome, showAdminToast } from '../admin-common.js';
import { renderDonutChart, renderMultiLineChart, renderLineCompare, renderHBarChart, COLORS } from '../charts.js';

const KPI_ICON = {
  surplus_risk: ICON.alert,
  kg_recovered: ICON.boxes,
  kg_donated: ICON.heart,
  donations_pending: ICON.donation,
  discount_sold: ICON.tag,
  lots_confirmed: ICON.shield,
};

function kpiMod(accent) {
  if (accent === 'green') return 'kpi-card--green';
  if (accent === 'warning' || accent === 'wine') return 'kpi-card--warning';
  if (accent === 'red') return 'kpi-card--risk';
  return '';
}

function scaleKpis(kpis, filter) {
  const f = filter.store;
  if (!f || f === 'todas') return kpis;
  return kpis.map((k) =>
    k.id === 'kg_donated'
      ? { ...k, value: String(Math.round(Number(k.value) * 0.85)), detail: `${k.detail} · ${f}` }
      : { ...k, detail: `${k.detail} · ${f}` }
  );
}

function seededJitter(values, seed, spread = 0.12) {
  let s = seed;
  return values.map((v, i) => {
    s = (s * 9301 + 49297 + i * 17) % 233280;
    const t = s / 233280 - 0.5;
    const wave = Math.sin(i * 1.7 + seed) * spread * 0.6;
    return Math.max(0, Math.round(v * (1 + wave + t * spread)));
  });
}

function diversifyCharts(charts, seed = Date.now() % 10000) {
  return {
    ...charts,
    monthlyRecovery: {
      ...charts.monthlyRecovery,
      series: charts.monthlyRecovery.series.map((s, idx) => ({
        ...s,
        values: seededJitter(s.values, seed + idx * 131, 0.14),
      })),
    },
    demandVsSales: {
      ...charts.demandVsSales,
      demand: seededJitter(charts.demandVsSales.demand, seed + 401, 0.1),
      sales: seededJitter(charts.demandVsSales.sales, seed + 509, 0.11),
    },
  };
}

function scaleCharts(charts, filter, chartSeed) {
  const factor = !filter.store || filter.store === 'todas' ? 1 : filter.store === 'Wong San Isidro' ? 0.72 : filter.store === 'Wong Surco' ? 0.68 : 1;
  const varied = diversifyCharts(charts, chartSeed);
  return {
    ...varied,
    destinationDistribution: varied.destinationDistribution.map((d) => ({
      ...d,
      value: Math.round(d.value * factor),
    })),
    donationsByOrg: varied.donationsByOrg.map((d) => ({ ...d, value: Math.round(d.value * factor) })),
  };
}

function renderDashboard(data, filter) {
  const kpis = scaleKpis(data.kpis, filter);
  const charts = scaleCharts(data.charts, filter, filter.chartSeed);

  document.getElementById('kpiGrid').innerHTML = kpis
    .map(
      (k) => `
    <article class="card kpi-card ${kpiMod(k.accent)}">
      <div class="kpi-card__inner">
        <div class="kpi-card__icon">${KPI_ICON[k.id] || ICON.dashboard}</div>
        <div class="kpi-card__body">
          <p class="kpi-card__label">${k.label}</p>
          <p class="kpi-card__value">${k.value}<span class="kpi-card__unit">${k.unit || ''}</span></p>
          <p class="kpi-card__detail">${k.detail}</p>
        </div>
      </div>
    </article>`
    )
    .join('');

  const destinationWithColors = charts.destinationDistribution.map((d) => ({
    ...d,
    color: COLORS[d.id] || d.color,
  }));
  renderDonutChart(document.getElementById('chartDestination'), destinationWithColors, {
    onSegmentClick: (seg) => showAdminToast(`Filtrando vista por destino: ${seg.label} (demo)`),
  });

  renderMultiLineChart(
    document.getElementById('chartMonthly'),
    charts.monthlyRecovery.labels,
    charts.monthlyRecovery.series
  );

  renderHBarChart(document.getElementById('chartExpiry'), charts.expiryRisk);
  renderHBarChart(
    document.getElementById('chartOrgs'),
    charts.donationsByOrg.map((d) => ({ ...d, color: COLORS.donation }))
  );
  renderLineCompare(
    document.getElementById('chartDemand'),
    charts.demandVsSales.labels,
    charts.demandVsSales.demand,
    charts.demandVsSales.sales
  );

  const expBody = document.getElementById('expiringTable');
  let rows = data.expiringSoon;
  if (filter.store && filter.store !== 'todas') rows = rows.filter((r) => r.store === filter.store);
  expBody.innerHTML = rows
    .map((r) => `<tr><td>${r.product}</td><td>${r.stock} uds.</td><td>${r.expiresIn}</td><td>${r.store || '—'}</td></tr>`)
    .join('');
}

function bindFilters(data, state) {
  const storeSel = document.getElementById('filterStore');
  const catSel = document.getElementById('filterCategory');
  const statusSel = document.getElementById('filterStatus');
  const dateSel = document.getElementById('filterPeriod');

  if (storeSel) {
    storeSel.innerHTML =
      '<option value="todas">Todas las tiendas</option>' +
      data.filterOptions.stores.map((s) => `<option value="${s}">${s}</option>`).join('');
    storeSel.value = state.store;
    storeSel.addEventListener('change', () => {
      state.store = storeSel.value;
      renderDashboard(data, state);
    });
  }
  if (catSel) {
    catSel.innerHTML =
      '<option value="todas">Todas las categorías</option>' +
      data.filterOptions.categories.map((c) => `<option value="${c}">${c}</option>`).join('');
    catSel.addEventListener('change', () => showAdminToast(`Filtro categoría aplicado: ${catSel.value} (demo)`));
  }
  if (statusSel) {
    statusSel.innerHTML = data.filterOptions.statuses.map((s) => `<option value="${s}">${s}</option>`).join('');
  }
  if (dateSel) {
    dateSel.innerHTML = ['2026-03', '2026-02', '2026-01'].map((p) => `<option value="${p}">${p}</option>`).join('');
    dateSel.addEventListener('change', () => showAdminToast(`Periodo ${dateSel.value} (datos demo)`));
  }
  document.getElementById('applyFilters')?.addEventListener('click', () => {
    renderDashboard(data, state);
    showAdminToast('Filtros aplicados');
  });
}

export function mountAdminPanel() {
  setupAdminChrome('panel');
  const state = {
    store: 'todas',
    category: 'todas',
    status: 'todos',
    chartSeed: Math.floor(Math.random() * 8000) + 1000,
  };

  loadAdminAnalytics()
    .then((data) => {
      renderDashboard(data, state);
      bindFilters(data, state);
    })
    .catch(console.error);
}