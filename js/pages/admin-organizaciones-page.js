import { loadOrganizations } from '../api.js';
import { setupAdminChrome } from '../admin-common.js';

function categoryChips(categories) {
  return categories.map((c) => `<span class="org-chip">${c}</span>`).join('');
}

export function mountAdminOrganizacionesPage() {
  setupAdminChrome('organizaciones');

  loadOrganizations().then((data) => {
    const root = document.getElementById('orgCards');
    root.innerHTML = data.organizations
      .map(
        (o) => `
      <article class="card org-card org-card--rich">
        ${
          o.imageUrl
            ? `<div class="org-card__media"><img src="${o.imageUrl}" alt="${o.name}" loading="lazy" /></div>`
            : `<div class="org-card__logo">${o.logoText}</div>`
        }
        <header class="org-card__header">
          <span class="org-card__eyebrow">${o.type}</span>
          <h3 class="org-card__title">${o.name}</h3>
        </header>
        <p class="org-card__desc">${o.description}</p>
        ${
          o.websiteUrl
            ? `<a class="org-card__link btn btn--secondary btn--sm" href="${o.websiteUrl}" target="_blank" rel="noopener noreferrer">${o.websiteLabel || 'Sitio web'}</a>`
            : ''
        }
        <div class="org-card__section">
          <h4 class="org-card__section-title">Categorías aceptadas</h4>
          <p class="org-chip-row">${categoryChips(o.acceptedCategories)}</p>
        </div>
        <dl class="org-card__facts">
          <div><dt>Alcance</dt><dd>${o.scope}</dd></div>
          <div><dt>Estado</dt><dd>${o.coordinationStatus}</dd></div>
          <div><dt>Kg entregados</dt><dd>${o.donationHistoryKg} kg</dd></div>
          <div><dt>Contacto</dt><dd>${o.adminContact || '—'}</dd></div>
          <div><dt>Protocolo</dt><dd>${o.protocolRef || '—'}</dd></div>
          <div><dt>Lead time</dt><dd>${o.avgLeadTimeDays != null ? `${o.avgLeadTimeDays} día(s)` : '—'}</dd></div>
          <div><dt>Último recojo</dt><dd>${o.lastPickupDate || '—'}</dd></div>
          <div><dt>Convenios tienda</dt><dd>${o.activeStoreAgreements ?? '—'}</dd></div>
        </dl>
      </article>`
      )
      .join('');
  });
}