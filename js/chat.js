export function initChatbot(container) {
  const fab = container.querySelector('#chatFab');
  const panel = container.querySelector('#chatPanel');
  const closeBtn = container.querySelector('#chatClose');
  const sendBtn = container.querySelector('#chatSend');
  const input = container.querySelector('#chatInput');
  const messages = container.querySelector('#chatMessages');
  if (!fab || !panel) return;

  let greeted = false;

  const append = (text, isBot) => {
    const el = document.createElement('div');
    el.className = `chat-bubble ${isBot ? 'chat-bubble--bot' : 'chat-bubble--user'}`;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  };

  const open = () => {
    panel.classList.add('is-open');
    if (messages.children.length === 0) {
      append('¡Hola! Soy tu asistente Circular Wong. ¿En qué te ayudo?', true);
      if (!greeted) {
        greeted = true;
        setTimeout(() => {
          append(
            'Hola, veo que buscas Aceite de Oliva. ¡Tenemos una unidad con 20% de descuento por pronto vencimiento!',
            true
          );
        }, 900);
      }
    }
  };

  fab.addEventListener('click', () => {
    if (panel.classList.contains('is-open')) panel.classList.remove('is-open');
    else open();
  });
  closeBtn?.addEventListener('click', () => panel.classList.remove('is-open'));

  const send = () => {
    const text = input.value.trim();
    if (!text) return;
    append(text, false);
    input.value = '';
    setTimeout(() => {
      append('Gracias. Revisa el aceite con sello de propósito en el catálogo o escribe "ofertas".', true);
    }, 1100);
  };

  sendBtn?.addEventListener('click', send);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') send();
  });
}