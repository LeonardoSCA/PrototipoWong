import { loadConfig, loadProducts, findProductById } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { mountChatWidget } from '../chat-widget.js';
import { productCardHtml, bindCarousel } from '../catalog-ui.js';
import { formatMoney, bindProductGridAdd } from '../catalog-shared.js';
import { productMediaMarkup } from '../product-view.js';
import { bindDotSlider } from '../slider.js';
import { bindDonationTooltips } from '../product-view.js';
import { ensureDemoImpactData } from '../demo-data.js';

function heroSlideHtml(slide, product) {
  const visual = product
    ? productMediaMarkup(product, { className: 'hero-banner__img' })
    : '';
  return `
  <article class="hero-banner hero-banner--slide">
    <div class="hero-banner--slide__copy">
      <h2>${slide.title}</h2>
      <p>${slide.subtitle}</p>
      <div class="hero-banner__actions">
        <a class="btn btn--primary" href="producto.html?id=${encodeURIComponent(slide.featuredId)}">${slide.cta || 'Ver producto'}</a>
        <a href="categorias.html" class="btn btn--secondary">Explorar categorías</a>
      </div>
    </div>
    <div class="hero-banner__visual">${visual}</div>
  </article>`;
}

function donationSlideHtml(p, formatMoney) {
  return `<div class="slider__slide slider__slide--product">${productCardHtml(p, formatMoney, { variant: 'carousel' })}</div>`;
}

function renderCarouselSection(catalog) {
  const track = document.getElementById('carouselTrack');
  const root = document.getElementById('productCarousel');
  if (!track || !root) return;

  const ids = catalog.carouselProductIds || [];
  const items = ids.map((id) => findProductById(catalog.products, id)).filter(Boolean);
  track.innerHTML = items.map((p) => productCardHtml(p, formatMoney, { variant: 'carousel' })).join('');
  bindCarousel(root, { autoplayMs: 5500 });
  bindDonationTooltips(root);
}

function renderDonationPromo(catalog) {
  const promo = catalog.donationPromo || {};
  const eyebrow = document.querySelector('.donation-promo__eyebrow');
  const title = document.getElementById('donationPromoTitle');
  const text = document.getElementById('donationPromoText');
  const cta = document.getElementById('donationPromoCta');
  if (eyebrow && promo.eyebrow) eyebrow.textContent = promo.eyebrow;
  if (title && promo.title) title.textContent = promo.title;
  if (text && promo.text) text.textContent = promo.text;
  if (cta && promo.cta) cta.textContent = promo.cta;

  const track = document.getElementById('donationPromoTrack');
  const root = document.getElementById('donationPromoCarousel');
  if (!track || !root) return;
  const ids = catalog.donationCarouselIds || [];
  const items = ids.map((id) => findProductById(catalog.products, id)).filter(Boolean);
  track.innerHTML = items.map((p) => donationSlideHtml(p, formatMoney)).join('');
  bindDotSlider(root, { intervalMs: 4500 });
  bindDonationTooltips(root);
}

function renderHeroSlides(catalog) {
  const track = document.getElementById('heroCarouselTrack');
  const root = document.getElementById('heroCarousel');
  if (!track || !root) return;

  const slides = catalog.heroSlides?.length ? catalog.heroSlides : [catalog.featuredBanner].filter(Boolean);
  track.innerHTML = slides
    .map((slide) => {
      const product = findProductById(catalog.products, slide.featuredId);
      return `<div class="slider__slide slider__slide--hero">${heroSlideHtml(slide, product)}</div>`;
    })
    .join('');
  bindDotSlider(root, { intervalMs: 6000 });
}

async function init() {
  await ensureDemoImpactData();
  const [config, catalog] = await Promise.all([loadConfig(), loadProducts()]);
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'inicio' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  renderDonationPromo(catalog);
  renderHeroSlides(catalog);
  renderCarouselSection(catalog);
  bindProductGridAdd(document);
  mountChatWidget();
}

init().catch(console.error);