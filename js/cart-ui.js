import { cartCount } from './storage.js';
import { ICON } from './icons.js';

export function updateCartBadge() {
  const count = cartCount();
  document.querySelectorAll('.cart-link__badge').forEach((badge) => {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.dataset.count = String(count);
    badge.hidden = count === 0;
  });
  document.querySelectorAll('.subnav__link--cart .subnav__badge').forEach((badge) => {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.hidden = count === 0;
  });
}

export function showCartToast(message = 'Producto agregado al carrito') {
  let el = document.getElementById('cartToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cartToast';
    el.className = 'cart-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="cart-toast__icon">${ICON.checkCircle}</span><span>${message}</span>`;
  el.classList.add('is-visible');
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
}