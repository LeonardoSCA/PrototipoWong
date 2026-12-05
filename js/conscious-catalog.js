export function isConsciousProduct(p) {
  return Boolean(p.consciousSale?.active);
}

export function consciousPricing(p) {
  if (!isConsciousProduct(p)) {
    return { price: p.price, originalPrice: null, conscious: false, note: null, discountPercent: 0 };
  }
  const cs = p.consciousSale;
  const original = cs.originalPrice ?? p.price;
  const price = cs.finalPrice ?? p.price;
  return {
    price,
    originalPrice: original,
    conscious: true,
    note: cs.note || 'Consumo responsable · producto de aprovechamiento.',
    discountPercent: cs.discountPercent ?? Math.round((1 - price / original) * 100),
  };
}