import { cartCount, getSessionRole, getUser } from './storage.js';
import { ICON } from './icons.js';

const LOGOUT = 'index.html?logout=1';

function roleLabel(role) {
  return role === 'admin' ? 'Administrador' : 'Cliente';
}

function navLink(href, label, icon, active, { badge = 0, emphasize = false, cartLink = false } = {}) {
  const classes = ['subnav__link'];
  if (active) classes.push('is-active');
  if (emphasize) classes.push('subnav__link--emphasis');
  if (cartLink) classes.push('subnav__link--cart');
  const badgeHtml =
    badge > 0 ? `<span class="subnav__badge">${badge > 99 ? '99+' : badge}</span>` : '';
  return `<a href="${href}" class="${classes.join(' ')}">${icon}<span>${label}</span>${badgeHtml}</a>`;
}

function renderSubnav(isAdmin, active, cart) {
  const logout = navLink(LOGOUT, 'Cerrar sesión', ICON.logout, false);

  if (!isAdmin) {
    const purposeActive =
      active === 'proposito' || active === 'donaciones' || active === 'aprovechamiento' || active === 'impacto';
    const storeLinks = [
      navLink('inicio.html', 'Inicio', ICON.home, active === 'inicio'),
      navLink('categorias.html', 'Categorías', ICON.grid, active === 'categorias'),
      navLink('proposito.html', 'Impacto y donación', ICON.trend, purposeActive),
      navLink('perfil.html', 'Mi perfil', ICON.user, active === 'perfil'),
      navLink('carrito.html', 'Carrito', ICON.cart, active === 'carrito', { badge: cart, emphasize: true, cartLink: true }),
    ];
    return `<nav class="subnav" aria-label="Menú secundario">
      <div class="subnav__inner">
        <div class="subnav__group subnav__group--store">${storeLinks.join('')}</div>
        <div class="subnav__divider" aria-hidden="true"></div>
        <div class="subnav__group subnav__group--session">${logout}</div>
      </div>
    </nav>`;
  }

  const purposeActive =
    active === 'proposito' || active === 'donaciones' || active === 'aprovechamiento' || active === 'impacto';
  const storeLinks = [
    navLink('inicio.html', 'Inicio', ICON.home, active === 'inicio'),
    navLink('categorias.html', 'Categorías', ICON.grid, active === 'categorias'),
    navLink('proposito.html', 'Impacto y donación', ICON.trend, purposeActive),
    navLink('perfil.html', 'Perfil', ICON.user, active === 'perfil'),
  ];

  const adminLinks = [
    navLink('admin.html', 'Panel', ICON.dashboard, active === 'dashboard', { emphasize: true }),
    navLink('admin-excedentes.html', 'Excedentes', ICON.boxes, active === 'excedentes'),
    navLink('admin-donaciones.html', 'Donaciones', ICON.heart, active === 'donaciones-admin'),
    navLink('admin-reportes.html', 'Reportes', ICON.trend, active === 'reportes'),
  ];

  return `<nav class="subnav subnav--admin-role" aria-label="Menú secundario">
    <div class="subnav__rows">
      <div class="subnav__row subnav__row--store" aria-label="Vista tienda">
        ${storeLinks.join('')}
        ${logout}
      </div>
      <div class="subnav__row subnav__row--admin" aria-label="Panel administrativo">
        <span class="subnav__group-label">Administración Wong</span>
        <div class="subnav__group-links">${adminLinks.join('')}</div>
      </div>
    </div>
  </nav>`;
}

export function renderClientHeader({ config, active = 'inicio', role = getSessionRole() }) {
  const isAdmin = role === 'admin';
  const count = isAdmin ? 0 : cartCount();
  const displayName = isAdmin
    ? (getUser()?.split('@')[0] || 'Admin')
    : (config.auth.client.displayName || 'Cliente').split(' ')[0];

  const searchEnabled =
    active === 'inicio' ||
    active === 'categorias' ||
    active === 'donaciones' ||
    active === 'aprovechamiento' ||
    active === 'proposito';

  const homeHref = 'inicio.html';

  return `
  <header class="site-header">
    <div class="site-header__accent" aria-hidden="true"></div>
    <div class="site-header__inner">
      <a href="${homeHref}" class="logo" aria-label="Wong inicio">Wong<span class="logo-sub">${config.brand.program}</span></a>
      <div class="search-wrap" role="search">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input type="search" id="globalSearch" placeholder="¿Qué estás buscando hoy?" ${searchEnabled ? '' : 'disabled'} />
      </div>
      <div class="header-actions">
        ${isAdmin ? '<a href="admin.html" class="btn btn--secondary btn--sm header-admin-link">Volver al panel</a>' : ''}
        <div class="user-pill ${isAdmin ? 'user-pill--admin' : 'user-pill--client'}">
          <span class="user-pill__hello">Hola, <strong>${displayName}</strong></span>
          <span class="role-badge ${isAdmin ? 'role-badge--admin' : 'role-badge--client'}">${roleLabel(role)}</span>
        </div>
      </div>
    </div>
    ${renderSubnav(isAdmin, active, count)}
  </header>`;
}

export function renderReserveTrustBanner() {
  return `
  <aside class="reserve-trust" role="note" aria-labelledby="reserveTrustTitle">
    <div class="reserve-trust__icon" aria-hidden="true">${ICON.shield}</div>
    <div class="reserve-trust__content">
      <p class="reserve-trust__title" id="reserveTrustTitle">Reserva temporal al pagar</p>
      <p class="reserve-trust__text">Cuando continuas al checkout, apartamos tus productos por <strong>10 minutos</strong> para que completes el pago con tranquilidad. Si el tiempo vence, vuelven al catálogo.</p>
    </div>
  </aside>`;
}

export function renderClientFooter() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__col site-footer__col--brand">
        <p class="site-footer__brand">Wong</p>
        <p class="site-footer__program">Cencosud Circular Stock</p>
        <p class="site-footer__tagline">Compra con propósito: menos desperdicio, más impacto en tu comunidad.</p>
      </div>
      <div class="site-footer__col">
        <p class="site-footer__heading">Te ayudamos</p>
        <ul class="site-footer__links">
          <li><a href="#">Centro de ayuda</a></li>
          <li><a href="#">Seguimiento de pedido</a></li>
          <li><a href="#">Cambios y devoluciones</a></li>
          <li><a href="#">Donaciones y comedores</a></li>
        </ul>
      </div>
      <div class="site-footer__col">
        <p class="site-footer__heading">Legales</p>
        <ul class="site-footer__links">
          <li><a href="#">Términos y condiciones</a></li>
          <li><a href="#">Política de privacidad</a></li>
          <li><a href="#">Libro de reclamaciones</a></li>
          <li><a href="#">Datos de la empresa</a></li>
        </ul>
      </div>
      <div class="site-footer__col">
        <p class="site-footer__heading">Síguenos</p>
        <div class="site-footer__social">
          <a href="#" class="site-footer__social-link" aria-label="Facebook">${ICON.socialFacebook}</a>
          <a href="#" class="site-footer__social-link" aria-label="Instagram">${ICON.socialInstagram}</a>
          <a href="#" class="site-footer__social-link" aria-label="YouTube">${ICON.socialYoutube}</a>
          <a href="#" class="site-footer__social-link" aria-label="LinkedIn">${ICON.socialLinkedin}</a>
        </div>
        <p class="site-footer__contact">Línea Wong: <a href="tel:017808080">(01) 708-0808</a></p>
      </div>
    </div>
    <div class="site-footer__bottom">
      <span>© ${year} Cencosud Perú S.A. Todos los derechos reservados.</span>
      <span class="site-footer__badges">Compra segura · Pagos protegidos</span>
    </div>
  </footer>`;
}