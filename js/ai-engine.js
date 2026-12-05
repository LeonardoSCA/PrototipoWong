/**
 * Motor de recomendaciones MVP — reglas + datos de demo.
 * No sustituye validación humana para inocuidad alimentaria.
 */

const DAY_MS = 86400000;

function daysToExpiry(expiryDate) {
  if (!expiryDate) return 999;
  const end = new Date(expiryDate).setHours(23, 59, 59, 999);
  return Math.ceil((end - Date.now()) / DAY_MS);
}

export function analyzeSurplusItem(item) {
  const daysLeft = daysToExpiry(item.expiryDate);
  const stock = item.stock || 0;
  const demand = item.demandEstimated ?? 0;
  const sales14 = item.salesHistory14d ?? 0;
  const dailySales = sales14 / 14;
  const coverageDays = dailySales > 0 ? stock / dailySales : stock > 0 ? 99 : 0;

  const signals = [];
  let recommendation = 'venta_normal';
  let riskLevel = item.riskLevel || 'medio';

  if (coverageDays < 2 && demand > stock) {
    signals.push('Demanda estimada supera stock disponible en menos de 2 días.');
    recommendation = 'reposicion';
    riskLevel = 'alto';
  } else if (daysLeft <= 2 && stock > 0) {
    signals.push(`Vencimiento en ${daysLeft} día(s); priorizar rotación.`);
    recommendation = 'descuento';
    riskLevel = 'alto';
  } else if (coverageDays > 10 && daysLeft <= 5) {
    signals.push('Exceso de cobertura vs. velocidad de venta con vencimiento cercano.');
    recommendation = 'candidato_donacion';
    riskLevel = 'alto';
  } else if (coverageDays > 7) {
    signals.push('Baja rotación respecto al stock actual.');
    recommendation = 'descuento';
    riskLevel = 'medio';
  } else if (daysLeft <= 4 && item.category?.match(/lácteos|panadería|carnes/i)) {
    signals.push('Categoría perecedera con ventana corta; evaluar donación tras inspección.');
    recommendation = 'candidato_donacion';
  }

  const explanation = [
    'Recomendación automática (no es decisión final).',
    ...signals,
    `Cobertura estimada: ${coverageDays.toFixed(1)} días · Vence en ${daysLeft} días.`,
    item.requiresHumanValidation !== false
      ? 'La aprobación para donación requiere responsable autorizado.'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    recommendation,
    riskLevel,
    signals,
    explanation,
    coverageDays,
    daysLeft,
    isAiRecommendation: true,
  };
}

export function recommendationLabel(key) {
  const map = {
    venta_normal: 'Venta normal',
    descuento: 'Descuento / Consumo Consciente',
    candidato_donacion: 'Candidato a donación',
    donacion_aprobada: 'Apto para donación (validado)',
    valorizacion: 'Evaluar valorización orgánica',
    reposicion: 'Riesgo de agotamiento',
  };
  return map[key] || key;
}