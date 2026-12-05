import { loadExcedentesCatalog } from '../api.js';
import { ICON } from '../icons.js';
import { setupAdminChrome, showAdminToast, classificationBadge, riskBadge } from '../admin-common.js';
import { analyzeSurplusItem, recommendationLabel } from '../ai-engine.js';

const ACTION_ICONS = {
  'Aplicar Descuento': ICON.tag,
  Descontar: ICON.tag,
  Redistribuir: ICON.truck,
  Donar: ICON.heart,
};

function rowActions(item, ai) {
  const rec = ai.recommendation;
  const actions = [];
  if (rec === 'descuento' || rec === 'reposicion') actions.push('Aplicar Descuento', 'Redistribuir');
  if (rec === 'candidato_donacion' || rec === 'donacion_aprobada') actions.push('Donar', 'Aplicar Descuento');
  if (!actions.length) actions.push('Aplicar Descuento', 'Redistribuir', 'Donar');
  return [...new Set(actions)].map((action) => {
    const label = action === 'Aplicar Descuento' ? 'Descontar' : action;
    const recommended = (rec === 'descuento' && label === 'Descontar') || (rec === 'candidato_donacion' && label === 'Donar');
    const icon = ACTION_ICONS[action] || ACTION_ICONS[label] || '';
    return `<button type="button" class="btn--ai${recommended ? ' is-recommended' : ''}" data-action="${action}" data-id="${item.id}"><span class="btn--ai__icon">${icon}</span><span>${label}</span></button>`;
  }).join('');
}

function openDetail(item, labels, ai) {
  const modal = document.getElementById('excDetailModal');
  const body = document.getElementById('excDetailBody');
  if (!modal || !body) return;
  body.innerHTML = `
    <div class="exc-detail">
      <div class="exc-detail__media"><img src="${item.image}" alt="" /></div>
      <div>
        <h3>${item.name}</h3>
        <p class="exc-detail__meta">SKU ${item.sku} · ${item.category} · ${item.store}</p>
        <dl class="exc-detail__dl">
          <div><dt>Existencias</dt><dd>${item.stock} uds. (${item.weightKg} kg est.)</dd></div>
          <div><dt>Historial ventas (14d)</dt><dd>${item.salesHistory14d} uds.</dd></div>
          <div><dt>Rotación</dt><dd>${item.rotation}</dd></div>
          <div><dt>Vencimiento</dt><dd>${item.expiryDate}</dd></div>
          <div><dt>Demanda estimada</dt><dd>${item.demandEstimated} uds./sem</dd></div>
          <div><dt>Riesgo</dt><dd>${riskBadge(ai.riskLevel)}</dd></div>
          <div><dt>Estado</dt><dd>${classificationBadge(item.classification, labels)}</dd></div>
          <div><dt>Recomendación IA</dt><dd>${recommendationLabel(ai.recommendation)}</dd></div>
        </dl>
        <div class="ai-explainer card">
          <p class="ai-explainer__tag">Recomendación automática · no es aprobación de donación</p>
          <p>${ai.explanation}</p>
        </div>
      </div>
    </div>`;
  modal.classList.add('is-open');
}

export function mountAdminExcedentesPage() {
  setupAdminChrome('excedentes');
  let catalog = null;
  let labels = {};

  loadExcedentesCatalog().then((data) => {
    catalog = data;
    labels = data.classificationLabels;
    renderTable(data.items);
    bindFilters(data.items);
  });

  function filteredItems(items) {
    const q = (document.getElementById('excSearch')?.value || '').toLowerCase();
    const store = document.getElementById('excFilterStore')?.value || 'todas';
    const cls = document.getElementById('excFilterClass')?.value || 'todas';
    return items.filter((it) => {
      if (store !== 'todas' && it.store !== store) return false;
      if (cls !== 'todas' && it.classification !== cls) return false;
      if (q && !it.name.toLowerCase().includes(q) && !it.sku.includes(q)) return false;
      return true;
    });
  }

  function renderTable(items) {
    const tbody = document.getElementById('excedentesTable');
    if (!tbody) return;
    tbody.innerHTML = filteredItems(items)
      .map((item) => {
        const ai = analyzeSurplusItem(item);
        return `<tr>
          <td>
            <button type="button" class="exc-row-btn" data-detail="${item.id}">
              <img class="exc-thumb" src="${item.image}" alt="" />
              <span><strong>${item.name}</strong><br/><small>${item.sku}</small></span>
            </button>
          </td>
          <td>${item.category}</td>
          <td>${item.store}</td>
          <td>${item.brand || '—'}</td>
          <td>${item.stock} uds. · ${item.weightKg} kg</td>
          <td>${item.salesHistory14d} uds.</td>
          <td>${item.demandEstimated} uds./sem</td>
          <td>${item.expiryDate}</td>
          <td>${riskBadge(ai.riskLevel)}</td>
          <td>${classificationBadge(item.classification, labels)}</td>
          <td><div class="exc-actions">${rowActions(item, ai)}</div></td>
        </tr>`;
      })
      .join('');
  }

  function bindFilters(items) {
    const stores = [...new Set(items.map((i) => i.store))];
    const storeSel = document.getElementById('excFilterStore');
    if (storeSel) {
      storeSel.innerHTML = '<option value="todas">Todas</option>' + stores.map((s) => `<option>${s}</option>`).join('');
    }
    const classSel = document.getElementById('excFilterClass');
    if (classSel) {
      classSel.innerHTML =
        '<option value="todas">Todas las clasificaciones</option>' +
        Object.entries(labels).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
    }
    ['excSearch', 'excFilterStore', 'excFilterClass'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => renderTable(items));
      document.getElementById(id)?.addEventListener('change', () => renderTable(items));
    });

    document.getElementById('excedentesTable')?.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-detail]');
      if (detailBtn) {
        const item = items.find((i) => i.id === detailBtn.dataset.detail);
        if (item) openDetail(item, labels, analyzeSurplusItem(item));
        return;
      }
      const btn = e.target.closest('.btn--ai');
      if (btn) showAdminToast();
    });
  }

  document.getElementById('excDetailClose')?.addEventListener('click', () => {
    document.getElementById('excDetailModal')?.classList.remove('is-open');
  });
  document.getElementById('excDetailModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'excDetailModal') e.target.classList.remove('is-open');
  });
}