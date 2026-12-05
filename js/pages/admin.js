/** @deprecated Usar módulos admin-*-page.js · mantiene compatibilidad mínima */
import { loadAdminData } from '../api.js';
import { ICON } from '../icons.js';
import { setupAdminChrome, showAdminToast } from '../admin-common.js';

const KPI_STYLE = {
  prediction: { mod: 'kpi-card--risk', icon: ICON.trend },
  surplus: { mod: 'kpi-card--warning', icon: ICON.alert },
  donation: { mod: 'kpi-card--green', icon: ICON.donation },
};

function kpiAccentClass(k) {
  if (k.id && KPI_STYLE[k.id]) return KPI_STYLE[k.id].mod;
  if (k.accent === 'green') return 'kpi-card--green';
  if (k.accent === 'wine') return 'kpi-card--warning';
  return 'kpi-card--risk';
}

function kpiIcon(k) {
  if (k.id && KPI_STYLE[k.id]) return KPI_STYLE[k.id].icon;
  return ICON.dashboard;
}

const ACTION_ICONS = {
  'Aplicar Descuento': ICON.tag,
  Descontar: ICON.tag,
  Redistribuir: ICON.truck,
  Donar: ICON.heart,
};

function actionButtonIcon(action, label) {
  return ACTION_ICONS[action] || ACTION_ICONS[label] || '';
}


function renderTableRows(rows, mode) {
  if (mode === 'dashboard') {
    return rows
      .map(
        (r) =>
          `<tr><td>${r.product}</td><td>${r.stock} uds.</td><td>${r.expiresIn}</td></tr>`
      )
      .join('');
  }
  return rows
    .map((r) => {
      const buttons = r.actions
        .map((action) => {
          const label = action === 'Aplicar Descuento' ? 'Descontar' : action;
          const recommended =
            (label === r.aiRecommendation || action === r.aiRecommendation) ? ' is-recommended' : '';
          const icon = actionButtonIcon(action, label);
          return `<button type="button" class="btn--ai${recommended}" data-action="${action}" data-product="${r.product}"><span class="btn--ai__icon">${icon}</span><span>${label}</span></button>`;
        })
        .join('');
      return `<tr>
        <td><strong>${r.product}</strong></td>
        <td>${r.stock} uds.</td>
        <td>${r.expiry}</td>
        <td><div style="display:flex;flex-wrap:wrap;gap:0.35rem">${buttons}</div></td>
      </tr>`;
    })
    .join('');
}

export function mountAdminPage({ activeNav }) {
  setupAdminChrome(activeNav);

  loadAdminData()
    .then((data) => {
      const kpiRoot = document.getElementById('kpiGrid');
      if (kpiRoot && data.kpis) {
        kpiRoot.innerHTML = data.kpis
          .map(
            (k) => `
          <article class="card kpi-card ${kpiAccentClass(k)}">
            <div class="kpi-card__inner">
              <div class="kpi-card__icon" aria-hidden="true">${kpiIcon(k)}</div>
              <div class="kpi-card__body">
                <p class="kpi-card__label">${k.label}</p>
                <p class="kpi-card__value">${k.value}</p>
                <p class="kpi-card__detail">${k.detail}</p>
              </div>
            </div>
          </article>`
          )
          .join('');
      }

      const expiringBody = document.getElementById('expiringTable');
      if (expiringBody && data.expiringSoon) {
        expiringBody.innerHTML = renderTableRows(data.expiringSoon, 'dashboard');
      }

      const excBody = document.getElementById('excedentesTable');
      if (excBody && data.excedentes) {
        excBody.innerHTML = renderTableRows(data.excedentes, 'excedentes');
        excBody.closest('table')?.addEventListener('click', (e) => {
          const btn = e.target.closest('.btn--ai');
          if (!btn) return;
          showAdminToast();
        });
      }

    })
    .catch(console.error);
}