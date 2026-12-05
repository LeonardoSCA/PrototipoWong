import { ICON } from './icons.js';

/**
 * Carrusel por transform (un slide visible), puntos centrados y autoplay.
 * Usa ancho del viewport en px (evita el bug de % sobre el track ancho).
 */
export function bindDotSlider(root, { intervalMs = 5500, autoplay = true } = {}) {
  if (!root) return;

  const viewport = root.querySelector('.slider__viewport');
  const track =
    root.querySelector('.slider__track') ||
    root.querySelector('.product-carousel__track') ||
    root.querySelector('.hero-carousel__track');
  const dotsRoot = root.querySelector('.slider__dots');

  if (!viewport || !track) return;

  const slides = () => [...track.children].filter((el) => el.nodeType === 1);
  let index = 0;
  let timer = null;

  const syncWidths = () => {
    const w = viewport.getBoundingClientRect().width;
    if (!w) return 0;
    slides().forEach((slide) => {
      slide.style.flex = `0 0 ${w}px`;
      slide.style.width = `${w}px`;
      slide.style.maxWidth = `${w}px`;
    });
    return w;
  };

  const goTo = (i) => {
    const n = slides().length;
    if (!n) return;
    const w = syncWidths() || viewport.getBoundingClientRect().width;
    index = ((i % n) + n) % n;
    track.style.transform = `translate3d(-${index * w}px, 0, 0)`;
    dotsRoot?.querySelectorAll('button').forEach((dot, j) => {
      dot.classList.toggle('is-active', j === index);
      dot.setAttribute('aria-selected', j === index ? 'true' : 'false');
    });
  };

  const buildDots = () => {
    if (!dotsRoot) return;
    dotsRoot.innerHTML = slides()
      .map(
        (_, i) =>
          `<button type="button" class="slider__dot" aria-label="Ir a diapositiva ${i + 1}" aria-selected="${i === 0 ? 'true' : 'false'}"></button>`
      )
      .join('');
    dotsRoot.querySelectorAll('button').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === 0);
      btn.addEventListener('click', () => {
        goTo(i);
        restartAutoplay();
      });
    });
  };

  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');
  if (prev && !prev.innerHTML.trim()) prev.innerHTML = ICON.chevronLeft;
  if (next && !next.innerHTML.trim()) next.innerHTML = ICON.chevronRight;
  prev?.addEventListener('click', () => {
    goTo(index - 1);
    restartAutoplay();
  });
  next?.addEventListener('click', () => {
    goTo(index + 1);
    restartAutoplay();
  });

  const stopAutoplay = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  const restartAutoplay = () => {
    stopAutoplay();
    if (!autoplay || slides().length <= 1) return;
    timer = setInterval(() => goTo(index + 1), intervalMs);
  };

  buildDots();
  goTo(0);
  restartAutoplay();

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => goTo(index));
    ro.observe(viewport);
  } else {
    window.addEventListener('resize', () => goTo(index));
  }

  root.addEventListener('mouseenter', stopAutoplay);
  root.addEventListener('mouseleave', restartAutoplay);
  root.addEventListener('focusin', stopAutoplay);
  root.addEventListener('focusout', restartAutoplay);
}