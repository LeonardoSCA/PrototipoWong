import {
  getPurchaseImpact,
  getLastOrder,
  setLastOrder,
  getDonationOptIn,
  setDonationOptIn,
} from './storage.js';

const DEMO_FLAG = 'cencosud_demo_impact_v2';

function persistPurchaseImpact(data) {
  localStorage.setItem('cencosud_purchase_impact', JSON.stringify(data));
}

export function recomputeImpactTotals(orders) {
  return orders.reduce(
    (t, o) => ({
      consciousCount: t.consciousCount + (o.consciousCount || 0),
      savings: Math.round((t.savings + (o.savings || 0)) * 100) / 100,
      donationEligibleUnits: t.donationEligibleUnits + (o.donationEligibleCount || 0),
      estimatedKgAvoided: Math.round((t.estimatedKgAvoided + (o.estimatedKgAvoided || 0)) * 10) / 10,
      donationOptInOrders: t.donationOptInOrders + (o.donationOptIn ? 1 : 0),
    }),
    {
      consciousCount: 0,
      savings: 0,
      donationEligibleUnits: 0,
      estimatedKgAvoided: 0,
      donationOptInOrders: 0,
    }
  );
}

/** Carga historial de impacto demo si el navegador aún no tiene datos reales. */
export async function ensureDemoImpactData() {
  if (localStorage.getItem(DEMO_FLAG) === '1') return getPurchaseImpact();

  let seed;
  try {
    const res = await fetch('/data/client-impact-seed.json');
    if (!res.ok) throw new Error('seed missing');
    seed = await res.json();
  } catch {
    return getPurchaseImpact();
  }

  const current = getPurchaseImpact();
  const hasRealOrders = current.orders.some((o) => o.isDemo !== true);
  if (hasRealOrders) {
    localStorage.setItem(DEMO_FLAG, '1');
    return current;
  }

  const existingIds = new Set(current.orders.map((o) => o.orderId));
  const demoOrders = (seed.orders || []).filter((o) => !existingIds.has(o.orderId));
  const orders = [...current.orders, ...demoOrders].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  const payload = {
    demoSeeded: true,
    orders,
    totals: recomputeImpactTotals(orders),
    adminStoreView: seed.adminStoreView,
  };
  persistPurchaseImpact(payload);

  if (seed.lastOrder && !getLastOrder()) {
    setLastOrder(seed.lastOrder);
  }
  if (!getDonationOptIn() && demoOrders.some((o) => o.donationOptIn)) {
    setDonationOptIn(true);
  }

  localStorage.setItem(DEMO_FLAG, '1');
  return payload;
}

export async function loadImpactAdminSummary() {
  try {
    const res = await fetch('/data/client-impact-seed.json');
    if (!res.ok) return null;
    const seed = await res.json();
    return seed.adminStoreView || null;
  } catch {
    return null;
  }
}

export function isImpactDemoSeeded() {
  const data = getPurchaseImpact();
  return !!data.demoSeeded || data.orders.some((o) => o.isDemo);
}