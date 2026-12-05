import { ICON } from './icons.js';

export const PRODUCT_PLACEHOLDER =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=640&q=85&auto=format&fit=crop';

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

export function productMediaMarkup(product, { className = 'product-card__img' } = {}) {
  const src = product.image || PRODUCT_PLACEHOLDER;
  const alt = escapeHtml(product.name);
  const ph = PRODUCT_PLACEHOLDER;
  return `<img class="${className}" src="${src}" alt="${alt}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${ph}';" />`;
}

export function donationBadgeMarkup() {
  return `<span class="donation-mark" tabindex="0">
    <span class="donation-mark__icon" aria-hidden="true">${ICON.gift}</span>
    <span class="donation-mark__tooltip" role="tooltip">
      <strong>Elegible para donación</strong>
      Si no se vende a tiempo, se dona a comedores solidarios locales.
    </span>
  </span>`;
}

let donationTooltipFloater = null;

function positionDonationTooltipFloater(mark, floater) {
  const r = mark.getBoundingClientRect();
  const margin = 8;
  const w = floater.offsetWidth;
  let left = r.right - w;
  let top = r.bottom + 10;
  if (left < margin) left = margin;
  if (left + w > window.innerWidth - margin) left = window.innerWidth - w - margin;
  if (top + floater.offsetHeight > window.innerHeight - margin) {
    top = r.top - floater.offsetHeight - 10;
    floater.classList.add('donation-mark__tooltip--above');
  } else {
    floater.classList.remove('donation-mark__tooltip--above');
  }
  floater.style.left = `${left}px`;
  floater.style.top = `${top}px`;
}

function hideDonationTooltipFloater() {
  donationTooltipFloater?.remove();
  donationTooltipFloater = null;
}

/** Tooltip en capa superior (no se recorta en carruseles ni cards con overflow). */
export function bindDonationTooltips(root = document) {
  root.querySelectorAll('.donation-mark:not([data-tip-bound])').forEach((mark) => {
    mark.dataset.tipBound = '1';
    const source = mark.querySelector('.donation-mark__tooltip');
    if (!source) return;

    const show = () => {
      hideDonationTooltipFloater();
      const floater = source.cloneNode(true);
      floater.classList.add('donation-mark__tooltip--portal');
      document.body.appendChild(floater);
      positionDonationTooltipFloater(mark, floater);
      donationTooltipFloater = floater;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => floater.classList.add('is-visible'));
      });
    };

    mark.addEventListener('mouseenter', show);
    mark.addEventListener('focus', show);
    mark.addEventListener('mouseleave', hideDonationTooltipFloater);
    mark.addEventListener('blur', hideDonationTooltipFloater);
  });
}

export function refreshDonationTooltipOnScroll() {
  if (!donationTooltipFloater) return;
  hideDonationTooltipFloater();
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', refreshDonationTooltipOnScroll, true);
}