import { ICON } from './icons.js';
import { initChatbot } from './chat.js';

export function mountChatWidget() {
  if (document.getElementById('chatFab')) {
    initChatbot(document.body);
    return;
  }

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'chat-fab';
  fab.id = 'chatFab';
  fab.setAttribute('aria-label', 'Asistente Circular IA');
  fab.innerHTML = `<span class="chat-fab__icon">${ICON.aiSpark}</span>`;

  const panel = document.createElement('div');
  panel.className = 'chat-panel';
  panel.id = 'chatPanel';
  panel.innerHTML = `
    <div class="chat-panel__head"><span>Asistente Circular IA</span><button type="button" id="chatClose" class="chat-panel__close" aria-label="Cerrar">×</button></div>
    <div class="chat-panel__body" id="chatMessages"></div>
    <div class="chat-panel__foot"><input type="text" id="chatInput" placeholder="Escribe aquí…" /><button type="button" class="btn btn--primary btn--sm" id="chatSend">Enviar</button></div>`;

  document.body.appendChild(fab);
  document.body.appendChild(panel);
  initChatbot(document.body);
}