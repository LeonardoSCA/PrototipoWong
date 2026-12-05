import { ICON } from './icons.js';
import { getUser, getSessionRole } from './storage.js';

export const ADMIN_NAV_ICONS = {
  panel: ICON.dashboard,
  excedentes: ICON.boxes,
  donaciones: ICON.heart,
  organizaciones: ICON.donation,
  reportes: ICON.trend,
};

export function showAdminToast(message = 'Acción aplicada con éxito. Datos actualizados') {
  let el = document.getElementById('adminToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'adminToast';
    el.className = 'admin-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="admin-toast__icon">${ICON.checkCircle}</span><span class="admin-toast__text">${message}</span>`;
  el.classList.add('is-visible');
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => el.classList.remove('is-visible'), 3800);
}

function ensureAdminMobileDrawer() {
  const shellSidebar = document.querySelector('.admin-shell > .admin-sidebar');
  if (!shellSidebar) return null;

  let drawer = document.getElementById('adminDrawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'adminDrawer';
    drawer.className = 'admin-mobile-drawer';
    drawer.innerHTML =
      '<div class="admin-mobile-drawer__shade" id="adminDrawerShade" aria-hidden="true"></div><div class="admin-mobile-drawer__panel" id="adminDrawerPanel" role="dialog" aria-modal="true" aria-label="Menú de administración"></div>';
    document.body.appendChild(drawer);
  }

  const panel = document.getElementById('adminDrawerPanel');
  if (panel && !panel.dataset.ready) {
    panel.innerHTML =
      '<button type="button" class="admin-mobile-drawer__close" id="adminDrawerClose" aria-label="Cerrar menú">Cerrar</button>';
    panel.insertAdjacentHTML('beforeend', shellSidebar.innerHTML);
    panel.dataset.ready = '1';
  }

  return drawer;
}

function bindAdminDrawer(drawer) {
  if (!drawer || drawer.dataset.bound === '1') return;
  drawer.dataset.bound = '1';

  const open = () => {
    drawer.classList.add('is-open');
    document.body.classList.add('admin-drawer-open');
  };
  const close = () => {
    drawer.classList.remove('is-open');
    document.body.classList.remove('admin-drawer-open');
  };

  document.getElementById('adminMenuBtn')?.addEventListener('click', open);
  document.getElementById('adminDrawerShade')?.addEventListener('click', close);
  document.getElementById('adminDrawerClose')?.addEventListener('click', close);
  drawer.querySelectorAll('.admin-mobile-drawer__panel a').forEach((a) => {
    a.addEventListener('click', close);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
  });
}

export function setupAdminChrome(activeNav) {
  const avatar = document.getElementById('adminAvatar');
  if (avatar && getSessionRole() === 'admin') {
    const user = getUser() || 'admin@cencosud.com';
    avatar.textContent = (user.split('@')[0]?.[0] || 'A').toUpperCase();
  }
  document.querySelectorAll('.admin-nav a[data-nav]').forEach((a) => {
    const key = a.dataset.nav;
    if (ADMIN_NAV_ICONS[key] && !a.querySelector('svg')) {
      a.insertAdjacentHTML('afterbegin', ADMIN_NAV_ICONS[key]);
    }
    a.classList.toggle('is-active', key === activeNav);
  });

  const drawer = ensureAdminMobileDrawer();
  if (drawer) {
    drawer.querySelectorAll('.admin-mobile-drawer__panel .admin-nav a[data-nav]').forEach((a) => {
      const key = a.dataset.nav;
      if (ADMIN_NAV_ICONS[key] && !a.querySelector('svg')) {
        a.insertAdjacentHTML('afterbegin', ADMIN_NAV_ICONS[key]);
      }
      a.classList.toggle('is-active', key === activeNav);
    });
    bindAdminDrawer(drawer);
  }
}

export function classificationBadge(classification, labels) {
  const meta = labels[classification] || { label: classification, mod: '' };
  return `<span class="status-badge status-badge--${meta.mod || 'neutral'}" title="${meta.description || ''}">${meta.label}</span>`;
}

export function riskBadge(level) {
  const map = { alto: 'high', medio: 'med', bajo: 'low' };
  return `<span class="risk-badge risk-badge--risk-${map[level] || 'med'}">${level}</span>`;
}