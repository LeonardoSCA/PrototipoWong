const DATA_BASE = '/data';

export async function loadConfig() {
  const res = await fetch(`${DATA_BASE}/config.json`);
  if (!res.ok) throw new Error('No se pudo cargar config.json');
  return res.json();
}

export async function loadProducts() {
  const res = await fetch(`${DATA_BASE}/products.json`);
  if (!res.ok) throw new Error('No se pudo cargar products.json');
  return res.json();
}

export async function loadAdminData() {
  const res = await fetch(`${DATA_BASE}/admin-dashboard.json`);
  if (!res.ok) throw new Error('No se pudo cargar admin-dashboard.json');
  return res.json();
}

export async function loadAdminAnalytics() {
  const res = await fetch(`${DATA_BASE}/admin-analytics.json`);
  if (!res.ok) throw new Error('No se pudo cargar admin-analytics.json');
  return res.json();
}

export async function loadExcedentesCatalog() {
  const res = await fetch(`${DATA_BASE}/excedentes.json`);
  if (!res.ok) throw new Error('No se pudo cargar excedentes.json');
  return res.json();
}

export async function loadDonationsSeed() {
  const res = await fetch(`${DATA_BASE}/donations-seed.json`);
  if (!res.ok) throw new Error('No se pudo cargar donations-seed.json');
  return res.json();
}

export async function loadOrganizations() {
  const res = await fetch(`${DATA_BASE}/organizations.json`);
  if (!res.ok) throw new Error('No se pudo cargar organizations.json');
  return res.json();
}

export async function loadReportsData() {
  const res = await fetch(`${DATA_BASE}/reports.json`);
  if (!res.ok) throw new Error('No se pudo cargar reports.json');
  return res.json();
}

export function formatMoney(amount, currency = 'S/') {
  return `${currency} ${Number(amount).toFixed(2)}`;
}

export function findProductById(products, id) {
  return products.find((p) => p.id === id) || null;
}