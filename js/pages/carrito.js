import { loadConfig } from '../api.js';
import {
  getCart,
  updateCartItemQty,
  removeCartItem,
  getDonationOptIn,
  setDonationOptIn,
} from '../storage.js';
import { renderClientHeader, renderClientFooter, renderReserveTrustBanner } from '../client-header.js';
import { formatMoney } from '../catalog-shared.js';
import { updateCartBadge } from '../cart-ui.js';
import { ICON } from '../icons.js';

function renderCart() {
  const cart = getCart();
  const linesEl = document.getElementById('cartLines');
  const emptyEl = document.getElementById('cartEmpty');
  const footEl = document.getElementById('cartFoot');
  const donationPanel = document.getElementById('cartDonationPanel');
  const donationList = document.getElementById('cartDonationList');
  const donationOptIn = document.getElementById('donationOptIn');
  const donationDetail = document.getElementById('cartDonationDetail');

  if (!cart.length) {
    linesEl.innerHTML = '';
    emptyEl.hidden = false;
    footEl.hidden = true;
    if (donationPanel) donationPanel.hidden = true;
    document.getElementById('cartSubtitle').textContent = 'Aún no has agregado productos.';
    updateCartBadge();
    return;
  }

  emptyEl.hidden = true;
  footEl.hidden = false;
  if (donationPanel) donationPanel.hidden = false;

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  linesEl.innerHTML = cart
    .map(
      (i) => `
    <article class="cart-line card" data-cart-id="${i.id}">
      <div class="cart-line__main">
        <h3 class="cart-line__name">${i.name}</h3>
        <p class="cart-line__meta">${formatMoney(i.price)} c/u${i.donationEligible ? ' · <span class="cart-line__donation-tag">Elegible donación</span>' : ''}</p>
        <div class="cart-line__qty-controls">
          <button type="button" class="cart-qty-btn" data-qty-minus="${i.id}" aria-label="Menos">−</button>
          <span class="cart-qty-value">${i.qty}</span>
          <button type="button" class="cart-qty-btn" data-qty-plus="${i.id}" aria-label="Más">+</button>
        </div>
      </div>
      <div class="cart-line__end">
        <p class="cart-line__price">${formatMoney(i.price * i.qty)}</p>
        <button type="button" class="cart-line__remove" data-remove="${i.id}">Quitar</button>
      </div>
    </article>`
    )
    .join('');

  document.getElementById('cartSubtotal').textContent = formatMoney(subtotal);
  document.getElementById('cartSubtitle').textContent = `${cart.reduce((n, i) => n + i.qty, 0)} unidad(es) en tu carrito.`;

  const eligible = cart.filter((i) => i.donationEligible);
  if (donationOptIn) donationOptIn.checked = getDonationOptIn();
  if (donationList) {
    donationList.innerHTML = eligible.length
      ? eligible.map((i) => `<li>${i.name} × ${i.qty}</li>`).join('')
      : '<li class="cart-donation-list__empty">No hay ítems elegibles en este carrito.</li>';
  }
  if (donationDetail) {
    donationDetail.hidden = !getDonationOptIn() || !eligible.length;
  }
  updateCartBadge();
}

async function init() {
  const config = await loadConfig();
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'carrito' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();
  document.getElementById('reserveTrustSlot').innerHTML = renderReserveTrustBanner();
  document.getElementById('donationPanelIcon')?.insertAdjacentHTML('afterbegin', ICON.heart);

  renderCart();

  document.getElementById('cartPanel')?.addEventListener('click', (e) => {
    const minus = e.target.closest('[data-qty-minus]');
    const plus = e.target.closest('[data-qty-plus]');
    const remove = e.target.closest('[data-remove]');
    if (minus) {
      const id = minus.dataset.qtyMinus;
      const item = getCart().find((i) => i.id === id);
      if (item) updateCartItemQty(id, item.qty - 1);
      renderCart();
    }
    if (plus) {
      const id = plus.dataset.qtyPlus;
      const item = getCart().find((i) => i.id === id);
      if (item) updateCartItemQty(id, item.qty + 1);
      renderCart();
    }
    if (remove) {
      removeCartItem(remove.dataset.remove);
      renderCart();
    }
  });

  document.getElementById('donationOptIn')?.addEventListener('change', (e) => {
    setDonationOptIn(e.target.checked);
    renderCart();
  });

  document.getElementById('donationLearnBtn')?.addEventListener('click', () => {
    const detail = document.getElementById('cartDonationExplain');
    if (detail) detail.hidden = !detail.hidden;
  });
}

init().catch(console.error);