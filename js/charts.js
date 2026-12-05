const COLORS = {
  discount: '#d52b1e',
  donation: '#059669',
  organic: '#d97706',
  identified: '#64748b',
  sold: '#d52b1e',
  donated: '#059669',
  valorized: '#d97706',
  demand: '#6366f1',
  sales: '#d52b1e',
};

function el(tag, attrs = {}, html = '') {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v != null) node.setAttribute(k, String(v));
  });
  if (html) node.innerHTML = html;
  return node;
}

function colorFor(seg) {
  return seg.color || COLORS[seg.id] || '#94a3b8';
}

/** Donut con gradiente cónico (visible en todos los navegadores). */
export function renderDonutChart(container, segments, { onSegmentClick, centerLabel = 'kg total', valueUnit = 'kg' } = {}) {
  if (!container) return;
  container.innerHTML = '';
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  const stops = segments
    .map((seg) => {
      const pct = (seg.value / total) * 100;
      const start = acc;
      acc += pct;
      return `${colorFor(seg)} ${start.toFixed(2)}% ${acc.toFixed(2)}%`;
    })
    .join(', ');

  const wrap = el('div', { class: 'chart-donut-wrap' });
  const ring = el('div', {
    class: 'chart-donut-css',
    style: `background: conic-gradient(${stops})`,
    role: 'img',
    'aria-label': 'Distribución por destino',
  });
  ring.innerHTML = `<div class="chart-donut-css__center"><strong>${Math.round(total)}</strong> ${centerLabel}</div>`;
  wrap.appendChild(ring);

  const legend = el('div', { class: 'chart-legend' });
  segments.forEach((seg) => {
    const pct = Math.round((seg.value / total) * 100);
    const item = el('button', { type: 'button', class: 'chart-legend__item' });
    const unit = valueUnit ? ` ${valueUnit}` : '';
    item.innerHTML = `<span class="chart-legend__swatch" style="background:${colorFor(seg)}"></span><span>${seg.label}</span> <strong>${seg.value}${unit} (${pct}%)</strong>`;
    if (onSegmentClick) item.addEventListener('click', () => onSegmentClick(seg));
    legend.appendChild(item);
  });
  wrap.appendChild(legend);
  container.appendChild(wrap);
}

/** Barras horizontales */
export function renderHBarChart(container, rows) {
  if (!container) return;
  const max = Math.max(...rows.map((r) => r.value), 1);
  container.innerHTML = rows
    .map((r) => {
      const pct = Math.max(4, (r.value / max) * 100);
      return `
    <div class="chart-hbar">
      <span class="chart-hbar__label">${r.label}</span>
      <div class="chart-hbar__track"><div class="chart-hbar__fill" style="width:${pct}%;background:${r.color || COLORS.donation}"></div></div>
      <span class="chart-hbar__val">${r.value} kg</span>
    </div>`;
    })
    .join('');
}

/** Varias líneas — evolución mensual distinguible */
export function renderMultiLineChart(container, labels, series) {
  if (!container) return;
  const w = Math.min(640, container.clientWidth || 560);
  const h = 220;
  const pad = { t: 20, r: 16, b: 32, l: 44 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const max = Math.max(...series.flatMap((s) => s.values), 1);
  const min = Math.min(0, ...series.flatMap((s) => s.values));
  const range = max - min || 1;
  const n = labels.length;
  const px = (i) => pad.l + (i / Math.max(n - 1, 1)) * innerW;
  const py = (v) => pad.t + innerH - ((v - min) / range) * innerH;

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = pad.t + innerH * (1 - t);
      const val = Math.round(min + range * t);
      return `<line class="chart-multi-line__grid" x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="9" fill="#94a3b8">${val}</text>`;
    })
    .join('');

  const paths = series
    .map((s) => {
      const d = s.values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ');
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join('');

  const dots = series
    .flatMap((s) =>
      s.values.map(
        (v, i) =>
          `<circle cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="3.5" fill="#fff" stroke="${s.color}" stroke-width="2"/>`
      )
    )
    .join('');

  const xLabels = labels
    .map((lab, i) => `<text x="${px(i)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#64748b">${lab}</text>`)
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" class="chart-multi-line" role="img">
      ${gridLines}
      ${paths}
      ${dots}
      ${xLabels}
    </svg>
    <div class="chart-legend chart-legend--inline">
      ${series.map((s) => `<span class="chart-legend__item"><span class="chart-legend__swatch" style="background:${s.color}"></span>${s.name}</span>`).join('')}
    </div>`;
}

/** Barras agrupadas (un cluster por mes, barras lado a lado) */
export function renderGroupedBars(container, labels, series) {
  if (!container) return;
  container.innerHTML = '';
  const max = Math.max(...series.flatMap((s) => s.values), 1);
  const wrap = el('div', { class: 'chart-bars-grouped' });
  labels.forEach((label, i) => {
    const col = el('div', { class: 'chart-bars-grouped__col' });
    col.innerHTML = `<span class="chart-bars-grouped__label">${label}</span>`;
    const cluster = el('div', { class: 'chart-bars-grouped__cluster' });
    series.forEach((s) => {
      const v = s.values[i] || 0;
      const hPct = Math.max(3, (v / max) * 100);
      cluster.appendChild(
        el('div', {
          class: 'chart-bars-grouped__bar',
          style: `height:${hPct}%;background:${s.color}`,
          title: `${s.name}: ${v} kg`,
        })
      );
    });
    col.appendChild(cluster);
    wrap.appendChild(col);
  });
  const key = el('div', { class: 'chart-legend chart-legend--inline' });
  series.forEach((s) => {
    key.innerHTML += `<span class="chart-legend__item"><span class="chart-legend__swatch" style="background:${s.color}"></span>${s.name}</span>`;
  });
  container.appendChild(wrap);
  container.appendChild(key);
}

export function renderLineCompare(container, labels, demand, sales) {
  renderMultiLineChart(container, labels, [
    { name: 'Demanda estimada', color: COLORS.demand, values: demand },
    { name: 'Ventas reales', color: COLORS.sales, values: sales },
  ]);
}

/** Pipeline trazabilidad */
export function renderFlowPipeline(container, steps) {
  if (!container) return;
  container.innerHTML = `<div class="chart-flow">${steps
    .map(
      (s) =>
        `<div class="chart-flow__step"><p class="chart-flow__label">${s.label}</p><p class="chart-flow__value">${s.value}${s.unit || ''}</p></div>`
    )
    .join('')}</div>`;
}

/** Barras verticales simples (impacto cliente) */
export function renderSimpleBars(container, labels, values, color = COLORS.discount) {
  if (!container) return;
  const max = Math.max(...values, 1);
  container.innerHTML = `
    <div class="chart-bars-grouped" style="height:140px">
      ${labels
        .map((lab, i) => {
          const v = values[i] || 0;
          const h = Math.max(4, (v / max) * 100);
          return `<div class="chart-bars-grouped__col"><span class="chart-bars-grouped__label">${lab}</span>
            <div class="chart-bars-grouped__cluster"><div class="chart-bars-grouped__bar" style="height:${h}%;width:60%;max-width:32px;background:${color}" title="${v}"></div></div></div>`;
        })
        .join('')}
    </div>`;
}

export { COLORS };