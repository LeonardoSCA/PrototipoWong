import { loadConfig } from '../api.js';
import { setSession, clearSession } from '../storage.js';
import { ensureDemoImpactData } from '../demo-data.js';
import { bindDemoCopy } from '../ui-copy.js';

async function init() {
  if (new URLSearchParams(window.location.search).get('logout')) {
    clearSession();
    window.history.replaceState({}, '', 'index.html');
  }

  const config = await loadConfig();
  const form = document.getElementById('loginForm');
  const errorEl = document.getElementById('authError');
  const passwordInput = document.getElementById('password');
  const passwordToggle = document.getElementById('passwordToggle');

  bindDemoCopy(document.getElementById('demoAccess'));

  passwordToggle?.addEventListener('click', () => {
    const showing = passwordInput.type === 'text';
    passwordInput.type = showing ? 'password' : 'text';
    passwordToggle.setAttribute('aria-pressed', String(!showing));
    passwordToggle.setAttribute('aria-label', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = passwordInput.value;
    const client = config.auth.client;
    const admin = config.auth.admin;

    let redirect = null;
    let role = null;
    if (email === client.email && password === client.password) {
      redirect = client.redirect;
      role = 'client';
    } else if (email === admin.email && password === admin.password) {
      redirect = admin.redirect;
      role = 'admin';
    }

    if (redirect && role) {
      setSession(email, role);
      ensureDemoImpactData()
        .catch(() => {})
        .finally(() => {
          window.location.href = redirect;
        });
      return;
    }

    errorEl.textContent = 'Correo o contraseña incorrectos.';
    errorEl.classList.add('is-visible');
  });
}

init().catch(console.error);