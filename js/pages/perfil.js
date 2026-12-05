import { loadConfig } from '../api.js';
import { renderClientHeader, renderClientFooter } from '../client-header.js';
import { getSessionRole, getUser, getPurchaseImpact } from '../storage.js';
import { ensureDemoImpactData } from '../demo-data.js';
import { formatMoney } from '../api.js';

async function init() {
  await ensureDemoImpactData();
  const config = await loadConfig();
  const role = getSessionRole();
  document.getElementById('appHeader').innerHTML = renderClientHeader({ config, active: 'perfil' });
  document.getElementById('appFooter').innerHTML = renderClientFooter();

  const email = getUser() || '—';
  const name =
    role === 'admin'
      ? email.split('@')[0] || 'Administrador'
      : config.auth.client.displayName || email;

  document.getElementById('profileName').textContent = name;
  document.getElementById('profileEmail').textContent = email;
  document.getElementById('profileRole').textContent = role === 'admin' ? 'Administrador' : 'Cliente';

  const impact = getPurchaseImpact().totals || {};
  document.getElementById('profileImpactSummary').textContent = `${impact.consciousCount ?? 0} ítems aprovechamiento · ${formatMoney(impact.savings ?? 0)} ahorrados`;
}

init().catch(console.error);