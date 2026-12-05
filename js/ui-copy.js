export async function copyText(value, { silent = true } = {}) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

export function bindDemoCopy(root) {
  root.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const kind = btn.getAttribute('data-copy-kind');
      await copyText(value, { silent: true });
      if (kind === 'client-email' || kind === 'admin-email') {
        document.getElementById('email').value = value;
      }
      if (kind === 'password') {
        document.getElementById('password').value = value;
      }
    });
  });
}