import { loadDonationsSeed, loadOrganizations } from '../api.js';
import { ensureAdminDonations, setAdminDonations } from '../storage.js';
import { setupAdminChrome, showAdminToast } from '../admin-common.js';
import { renderDonutChart, renderHBarChart, renderFlowPipeline } from '../charts.js';

function statusBadge(status, labels) {
  return `<span class="status-badge status-badge--donation">${labels[status] || status}</span>`;
}

function nextDonationId(list) {
  const n = list.length + 1;
  return `DON-WNG-2026-${String(n).padStart(3, '0')}`;
}

export function mountAdminDonacionesPage() {
  setupAdminChrome('donaciones');
  let statusLabels = {};
  let orgs = [];

  Promise.all([loadDonationsSeed(), loadOrganizations()]).then(([seed, orgData]) => {
    statusLabels = seed.statusLabels;
    orgs = orgData.organizations;
    const list = ensureAdminDonations([...seed.donations]);
    renderList(list, statusLabels);
    renderDonationCharts(list, statusLabels);
    bindForm(orgs, list, statusLabels);
    bindOrgSelect(orgs);
  });

  function renderDonationCharts(list, labels) {
    const byStatus = {};
    list.forEach((d) => {
      const key = labels[d.status] || d.status;
      byStatus[key] = (byStatus[key] || 0) + 1;
    });
    const statusSegments = Object.entries(byStatus).map(([label, value], i) => ({
      id: `s${i}`,
      label,
      value,
      color: ['#6366f1', '#d97706', '#059669', '#d52b1e', '#64748b'][i % 5],
    }));
    if (statusSegments.length) {
      renderDonutChart(document.getElementById('donationChartStatus'), statusSegments, {
        centerLabel: 'lotes',
        valueUnit: '',
      });
    }

    const byOrg = {};
    list.forEach((d) => {
      byOrg[d.organizationName] = (byOrg[d.organizationName] || 0) + d.totalWeightKg;
    });
    renderHBarChart(
      document.getElementById('donationChartOrgs'),
      Object.entries(byOrg).map(([label, value]) => ({ label, value: Math.round(value * 10) / 10 }))
    );

    const confirmed = list.filter((d) => d.receiptConfirmed).length;
    const pending = list.length - confirmed;
    const inTransit = list.filter((d) => d.status === 'recojo' || d.status === 'asignado').length;
    renderFlowPipeline(document.getElementById('donationChartFlow'), [
      { label: 'Registros totales', value: list.length, unit: '' },
      { label: 'En recojo / asignados', value: inTransit, unit: '' },
      { label: 'Pend. recepción', value: pending, unit: '' },
      { label: 'Recepción confirmada', value: confirmed, unit: '' },
    ]);
  }

  function renderList(list, labels) {
    const tbody = document.getElementById('donationsTable');
    if (!tbody) return;
    tbody.innerHTML = list
      .map(
        (d) => `
      <tr data-id="${d.id}">
        <td><button type="button" class="link-btn" data-open="${d.id}">${d.id}</button></td>
        <td>${statusBadge(d.status, labels)}</td>
        <td>${d.organizationName}</td>
        <td>${d.store}</td>
        <td>${d.totalWeightKg} kg</td>
        <td>${d.receiptConfirmed ? 'Sí' : 'No'}</td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = list.find((x) => x.id === btn.dataset.open);
        if (d) openDetail(d, labels);
      });
    });
  }

  function openDetail(d, labels) {
    const el = document.getElementById('donationDetail');
    if (!el) return;
    el.hidden = false;
    el.innerHTML = `
      <header class="admin-card-head"><h3>${d.id}</h3></header>
      <div class="donation-detail card" style="margin:1rem;border:none;box-shadow:none">
        <p><strong>Estado:</strong> ${labels[d.status]}</p>
        <p><strong>Organización:</strong> ${d.organizationName}</p>
        <p><strong>Tienda:</strong> ${d.store}</p>
        <p><strong>Recojo:</strong> ${d.pickupDate ? new Date(d.pickupDate).toLocaleString('es-PE') : 'Por programar'}</p>
        <p><strong>Responsable:</strong> ${d.responsible || '—'}</p>
        <p><strong>Observaciones calidad:</strong> ${d.qualityNotes || '—'}</p>
        <p><strong>Recepción confirmada:</strong> ${d.receiptConfirmed ? 'Sí' : 'No'}</p>
        <ul>${d.items.map((i) => `<li>${i.name} × ${i.qty} (${i.weightKg} kg) · vence ${i.expiry}</li>`).join('')}</ul>
        <p class="demo-tag">Destino final registrado solo con recepción confirmada.</p>
      </div>`;
  }

  function bindOrgSelect(organizations) {
    const sel = document.getElementById('newDonationOrg');
    if (sel) sel.innerHTML = organizations.map((o) => `<option value="${o.id}">${o.name}</option>`).join('');
  }

  function bindForm(organizations, list, labels) {
    document.getElementById('donationForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const orgId = document.getElementById('newDonationOrg').value;
      const org = organizations.find((o) => o.id === orgId);
      const record = {
        id: nextDonationId(list),
        status: 'candidato',
        organizationId: orgId,
        organizationName: org?.name || orgId,
        store: document.getElementById('newDonationStore').value,
        items: [
          {
            name: document.getElementById('newDonationProduct').value,
            qty: Number(document.getElementById('newDonationQty').value),
            weightKg: Number(document.getElementById('newDonationWeight').value),
            expiry: document.getElementById('newDonationExpiry').value,
          },
        ],
        totalWeightKg: Number(document.getElementById('newDonationWeight').value),
        pickupDate: document.getElementById('newDonationPickup').value || null,
        responsible: document.getElementById('newDonationResp').value,
        qualityNotes: document.getElementById('newDonationNotes').value,
        receiptConfirmed: false,
        history: [{ at: new Date().toISOString().slice(0, 10), action: 'Registro creado en prototipo' }],
      };
      list.unshift(record);
      setAdminDonations(list);
      renderList(list, labels);
      renderDonationCharts(list, labels);
      showAdminToast(`Donación ${record.id} registrada`);
      e.target.reset();
    });
  }
}