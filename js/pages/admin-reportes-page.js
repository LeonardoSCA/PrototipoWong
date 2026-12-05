import { loadReportsData } from '../api.js';
import { setupAdminChrome, showAdminToast } from '../admin-common.js';
import { renderDonutChart, renderMultiLineChart, renderFlowPipeline, COLORS } from '../charts.js';

function exportCsv(period, row) {
  const headers = ['periodo', 'tienda', 'kg_descuento', 'kg_donados', 'kg_valorizados', 'kg_aprovechados', 'donaciones_completadas', 'trazabilidad_pct', 'valor_recuperado'];
  const vals = [
    period,
    row.store,
    row.kgDiscount,
    row.kgDonated,
    row.kgValorized,
    row.kgTotalRecovered,
    row.donationsCompleted,
    row.traceabilityCompletePct,
    row.economicRecovered,
  ];
  const csv = `${headers.join(',')}\n${vals.join(',')}\n`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `reporte-sostenibilidad-${period}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function renderReportCharts(data, row, period) {
  renderDonutChart(
    document.getElementById('reportChartDestino'),
    [
      { id: 'discount', label: 'Venta con descuento', value: row.kgDiscount },
      { id: 'donation', label: 'Donación entregada', value: row.kgDonated },
      { id: 'organic', label: 'Valorización', value: row.kgValorized },
    ],
    {}
  );

  const periods = data.periods.slice().reverse();
  renderMultiLineChart(document.getElementById('reportChartTrend'), periods, [
    {
      name: 'Kg descuento',
      color: COLORS.discount,
      values: periods.map((p) => data.byPeriod[p].kgDiscount),
    },
    {
      name: 'Kg donados',
      color: COLORS.donation,
      values: periods.map((p) => data.byPeriod[p].kgDonated),
    },
    {
      name: 'Kg valorizados',
      color: COLORS.organic,
      values: periods.map((p) => data.byPeriod[p].kgValorized),
    },
  ]);

  renderFlowPipeline(document.getElementById('reportChartFlow'), [
    { label: 'Identificados', value: row.identified, unit: ' kg' },
    { label: 'Aprobados', value: row.approved, unit: ' kg' },
    { label: 'Asignados', value: row.assigned, unit: ' kg' },
    { label: 'Entregados', value: row.delivered, unit: ' kg' },
  ]);

  const orgEl = document.getElementById('reportFlowOrgs');
  if (orgEl) {
    orgEl.textContent = `Organizaciones del periodo ${period}: ${row.organizations.join(' · ')} · Trazabilidad completa: ${row.traceabilityCompletePct}%`;
  }

}

export function mountAdminReportesPage() {
  setupAdminChrome('reportes');

  loadReportsData().then((data) => {
    const periodSel = document.getElementById('reportPeriod');
    const storeSel = document.getElementById('reportStore');
    periodSel.innerHTML = data.periods.map((p) => `<option value="${p}">${p}</option>`).join('');
    storeSel.innerHTML = ['Wong Miraflores', 'Wong San Isidro', 'Wong Surco'].map((s) => `<option>${s}</option>`).join('');

    const render = () => {
      const period = periodSel.value;
      const row = { ...data.byPeriod[period] };
      if (storeSel.value !== 'Wong Miraflores') {
        const f = storeSel.value === 'Wong San Isidro' ? 0.75 : 0.7;
        Object.keys(row).forEach((k) => {
          if (typeof row[k] === 'number') row[k] = Math.round(row[k] * f * 10) / 10;
        });
        row.store = storeSel.value;
      }
      document.getElementById('reportGrid').innerHTML = `
        <article class="card report-stat"><p class="report-stat__label">Kg vendidos con descuento</p><p class="report-stat__value">${row.kgDiscount}</p></article>
        <article class="card report-stat"><p class="report-stat__label">Kg donados (entregados)</p><p class="report-stat__value">${row.kgDonated}</p></article>
        <article class="card report-stat"><p class="report-stat__label">Kg valorizados</p><p class="report-stat__value">${row.kgValorized}</p></article>
        <article class="card report-stat"><p class="report-stat__label">Kg totales aprovechados</p><p class="report-stat__value">${row.kgTotalRecovered}</p></article>
        <article class="card report-stat"><p class="report-stat__label">Donaciones completadas</p><p class="report-stat__value">${row.donationsCompleted}</p></article>
        <article class="card report-stat"><p class="report-stat__label">Trazabilidad completa</p><p class="report-stat__value">${row.traceabilityCompletePct}%</p></article>
        <article class="card report-stat"><p class="report-stat__label">Valor económico recuperado (demo)</p><p class="report-stat__value">S/ ${row.economicRecovered.toFixed(2)}</p></article>`;

      renderReportCharts(data, row, period);
      document.getElementById('exportCsv').onclick = () => exportCsv(period, row);
    };

    periodSel.addEventListener('change', render);
    storeSel.addEventListener('change', render);
    document.getElementById('printReport')?.addEventListener('click', () => {
      window.print();
      showAdminToast('Vista de impresión abierta');
    });
    render();
  });
}