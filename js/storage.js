const KEYS = {
  user: 'cencosud_user',
  role: 'cencosud_role',
  cart: 'cencosud_cart',
  reserveEnd: 'cencosud_reserve_end',
  lastOrder: 'cencosud_last_order',
  donationOptIn: 'cencosud_donation_opt_in',
  adminDonations: 'cencosud_admin_donations',
  purchaseImpact: 'cencosud_purchase_impact',
};

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.cart) || '[]');
  } catch {
    return [];
  }
}

export function setCart(items) {
  localStorage.setItem(KEYS.cart, JSON.stringify(items));
}

export function addCartItem({
  id,
  name,
  price,
  qty = 1,
  donationEligible = false,
  conscious = false,
  originalPrice = null,
}) {
  const cart = getCart();
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.qty += qty;
    if (donationEligible) existing.donationEligible = true;
    if (conscious) {
      existing.conscious = true;
      if (originalPrice) existing.originalPrice = originalPrice;
    }
  } else {
    cart.push({
      id,
      name,
      price: Number(price),
      qty,
      donationEligible: !!donationEligible,
      conscious: !!conscious,
      originalPrice: originalPrice ? Number(originalPrice) : null,
    });
  }
  setCart(cart);
  return cart;
}

export function updateCartItemQty(id, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return cart;
  if (qty <= 0) return removeCartItem(id);
  item.qty = qty;
  setCart(cart);
  return cart;
}

export function removeCartItem(id) {
  const cart = getCart().filter((i) => i.id !== id);
  setCart(cart);
  return cart;
}

export function getDonationOptIn() {
  return localStorage.getItem(KEYS.donationOptIn) === '1';
}

export function setDonationOptIn(enabled) {
  localStorage.setItem(KEYS.donationOptIn, enabled ? '1' : '0');
}

export function cartCount() {
  return getCart().reduce((sum, item) => sum + (item.qty || 0), 0);
}

export function clearCart() {
  localStorage.removeItem(KEYS.cart);
}

export function getReserveEnd() {
  const raw = localStorage.getItem(KEYS.reserveEnd);
  return raw ? Number(raw) : null;
}

export function setReserveEnd(timestampMs) {
  localStorage.setItem(KEYS.reserveEnd, String(timestampMs));
}

export function clearReserve() {
  localStorage.removeItem(KEYS.reserveEnd);
}

export function reserveSecondsLeft() {
  const end = getReserveEnd();
  if (!end) return 0;
  return Math.max(0, Math.floor((end - Date.now()) / 1000));
}

export function setUser(email) {
  localStorage.setItem(KEYS.user, email);
}

export function getUser() {
  return localStorage.getItem(KEYS.user);
}

export function setSession(email, role) {
  setUser(email);
  localStorage.setItem(KEYS.role, role);
}

export function getSessionRole() {
  return localStorage.getItem(KEYS.role) || 'client';
}

export function isAdminSession() {
  return getSessionRole() === 'admin';
}

export function clearSession() {
  localStorage.removeItem(KEYS.user);
  localStorage.removeItem(KEYS.role);
}

export function setLastOrder(order) {
  localStorage.setItem(KEYS.lastOrder, JSON.stringify(order));
}

export function getLastOrder() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.lastOrder) || 'null');
  } catch {
    return null;
  }
}

export function getAdminDonations() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.adminDonations) || 'null');
  } catch {
    return null;
  }
}

export function setAdminDonations(list) {
  localStorage.setItem(KEYS.adminDonations, JSON.stringify(list));
}

export function ensureAdminDonations(seedList) {
  let list = getAdminDonations();
  if (!list) {
    list = seedList;
    setAdminDonations(list);
  }
  return list;
}

const EMPTY_IMPACT_TOTALS = {
  consciousCount: 0,
  savings: 0,
  donationEligibleUnits: 0,
  estimatedKgAvoided: 0,
  donationOptInOrders: 0,
};

export function getPurchaseImpact() {
  try {
    const raw = JSON.parse(
      localStorage.getItem(KEYS.purchaseImpact) ||
        `{"orders":[],"totals":${JSON.stringify(EMPTY_IMPACT_TOTALS)}}`
    );
    if (!raw.totals) raw.totals = { ...EMPTY_IMPACT_TOTALS };
    return raw;
  } catch {
    return { orders: [], totals: { ...EMPTY_IMPACT_TOTALS } };
  }
}

export function recordPurchaseImpact(order, { consciousLines = [], savings = 0 } = {}) {
  const data = getPurchaseImpact();
  const donationEligibleCount = (order.items || []).reduce(
    (s, l) => s + (l.donationEligible ? l.qty : 0),
    0
  );
  const consciousCount = consciousLines.reduce((s, l) => s + l.qty, 0);
  const estimatedKgAvoided = Math.round(consciousCount * 0.35 * 10) / 10;

  data.orders.unshift({
    orderId: order.id,
    at: order.at,
    total: order.total,
    consciousCount,
    savings,
    donationEligibleCount,
    estimatedKgAvoided,
    donationOptIn: getDonationOptIn(),
    isDemo: false,
    lines: consciousLines.map((l) => ({
      name: l.name,
      qty: l.qty,
      savings: l.originalPrice ? (l.originalPrice - l.price) * l.qty : 0,
    })),
  });

  data.totals.consciousCount = data.orders.reduce((s, o) => s + (o.consciousCount || 0), 0);
  data.totals.savings = Math.round(data.orders.reduce((s, o) => s + (o.savings || 0), 0) * 100) / 100;
  data.totals.donationEligibleUnits = data.orders.reduce((s, o) => s + (o.donationEligibleCount || 0), 0);
  data.totals.estimatedKgAvoided =
    Math.round(data.orders.reduce((s, o) => s + (o.estimatedKgAvoided || 0), 0) * 10) / 10;
  data.totals.donationOptInOrders = data.orders.filter((o) => o.donationOptIn).length;

  localStorage.setItem(KEYS.purchaseImpact, JSON.stringify(data));
  return data;
}