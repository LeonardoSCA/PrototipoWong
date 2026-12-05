import { loadConfig, loadProducts, formatMoney, findProductById } from '../api.js';
import { addCartItem } from '../storage.js';
import { consciousPricing } from '../conscious-catalog.js';
import { updateCartBadge } from '../cart-ui.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { productMediaMarkup } from '../product-view.js';

async function init() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  const product = findProductById(catalog.products, id);

  if (!product) {
    window.location.href = 'inicio.html';
    return;
  }

  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'inicio' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  document.getElementById('breadcrumb').innerHTML = `<a href="inicio.html">Inicio</a> › ${product.category} › ${product.name}`;
  document.getElementById('pBrand').textContent = product.brand.toUpperCase();
  document.getElementById('pTitle').textContent = product.name;
  document.getElementById('pMeta').textContent = `${product.pack} · Código ${product.sku}`;
  document.getElementById('pPrice').textContent = formatMoney(product.price);
  document.getElementById('pPriceSub').textContent = product.pricePerUnit || '';
  const gallery = document.getElementById('pGallery');
  gallery.innerHTML = productMediaMarkup(product, { className: 'product-card__img' });
  document.getElementById('pDesc').textContent = product.description;

  const lowStock = product.stock < config.commerce.lowStockThreshold;
  document.getElementById('lowStockBox').hidden = !lowStock;

  const purpose = document.getElementById('purposeSeal');
  if (product.purposeSeal) {
    purpose.hidden = false;
    purpose.textContent = 'Sello de Propósito — Próximo a vencer. Si no se vende, será donado.';
  }

  if (product.donationEligible) {
    document.getElementById('donationBadge').hidden = false;
  }

  let qty = 1;
  const qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyMinus').addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    qtyInput.value = qty;
  });
  document.getElementById('qtyPlus').addEventListener('click', () => {
    qty += 1;
    qtyInput.value = qty;
  });

  document.getElementById('addCartBtn').addEventListener('click', () => {
    const cp = consciousPricing(product);
    addCartItem({
      id: product.id,
      name: product.name,
      price: cp.price,
      qty,
      donationEligible: product.donationEligible,
      conscious: cp.conscious,
      originalPrice: cp.originalPrice,
    });
    updateCartBadge();
    window.location.href = 'carrito.html';
  });

  document.getElementById('storeBtn').addEventListener('click', () => {
    alert(`Disponibilidad en tienda Wong ${config.delivery.zone}: ${product.stock} unidades.`);
  });

  mountChatWidget();
}

init().catch(console.error);