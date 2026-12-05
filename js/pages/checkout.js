import { loadConfig, formatMoney } from '../api.js';
import { getCart, clearCart, clearReserve, recordPurchaseImpact } from '../storage.js';
import { renderClientHeader, renderClientFooter, renderReserveTrustBanner } from '../client-header.js';
import { startReservation, resumeReservation, formatCountdown, stopReservation } from '../reserve.js';
import { setLastOrder } from '../storage.js';

function renderSummary(cart, shipping) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal + (cart.length ? shipping : 0);
  document.getElementById('orderLines').innerHTML = cart
    .map(
      (i) => `<div class="order-line"><span>${i.name} × ${i.qty}</span><span>${formatMoney(i.price * i.qty)}</span></div>`
    )
    .join('');
  document.getElementById('subtotal').textContent = formatMoney(subtotal);
  document.getElementById('shipping').textContent = cart.length ? formatMoney(shipping) : formatMoney(0);
  document.getElementById('total').textContent = formatMoney(total);
  document.getElementById('payBtn').textContent = `Pagar ${formatMoney(total)}`;
  return { subtotal, total };
}

function openReserveModal(productName) {
  const modal = document.getElementById('reserveModal');
  document.getElementById('reserveProductText').textContent = `Bloqueamos tu ${productName} mientras completas el pago.`;
  modal.classList.add('is-open');
}

function closeReserveModal() {
  document.getElementById('reserveModal').classList.remove('is-open');
}

function bindTimer(minutes) {
  const el = document.getElementById('reserveTimer');
  const onTick = (left) => {
    el.textContent = formatCountdown(left);
  };
  const onExpire = () => {
    stopReservation();
    clearCart();
    clearReserve();
    window.location.href = 'reserva-expirada.html';
  };

  if (!resumeReservation(onTick, onExpire)) {
    startReservation(minutes, onTick, onExpire);
  }
}

async function init() {
  const config = await loadConfig();
  const cart = getCart();
  if (!cart.length) {
    window.location.href = 'carrito.html';
    return;
  }

  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'carrito' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();
  document.getElementById('reserveTrustSlot').innerHTML = renderReserveTrustBanner();

  const { total } = renderSummary(cart, config.commerce.shippingCost);
  const mainItem = cart[0];

  openReserveModal(mainItem.name);
  bindTimer(config.commerce.reservationMinutes);

  document.getElementById('continuePay').addEventListener('click', closeReserveModal);
  document.getElementById('reserveModal').addEventListener('click', (e) => {
    if (e.target.id === 'reserveModal') closeReserveModal();
  });

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!document.getElementById('reserveTimer').textContent || document.getElementById('reserveTimer').textContent === '00:00') {
      window.location.href = 'reserva-expirada.html';
      return;
    }
    const order = {
      id: `W-${Math.floor(10000000 + Math.random() * 90000000)}`,
      total,
      items: cart,
      at: new Date().toISOString(),
    };
    const consciousLines = cart.filter((i) => i.conscious);
    const savings = consciousLines.reduce(
      (s, i) => s + (i.originalPrice ? i.originalPrice - i.price : 0) * i.qty,
      0
    );
    recordPurchaseImpact(order, { consciousLines, savings });
    setLastOrder(order);
    stopReservation();
    clearReserve();
    clearCart();
    window.location.href = 'confirmacion.html';
  });
}

init().catch(console.error);