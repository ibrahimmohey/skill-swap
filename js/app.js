import { subscribe } from './store.js';
import { renderHeader, renderFooter, closeModal } from './components.js';
import {
  renderHomeView,
  renderExploreView,
  renderMatchesView,
  renderRequestsView,
  renderMessagesView,
  renderRegisterView,
  renderLoginView,
  renderProfileView
} from './views.js';

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || 'home';
  const [routePart, queryPart] = raw.split('?');
  const route = routePart.toLowerCase();
  const query = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((val, key) => {
      query[key] = val;
    });
  }
  return { route, query };
}

function renderRoute() {
  const { route, query } = parseHash();
  const main = document.getElementById('main-content');
  if (!main) return;

  renderHeader(route);
  renderFooter();

  switch (route) {
    case 'explore':
      renderExploreView(main, query);
      break;
    case 'matches':
      renderMatchesView(main);
      break;
    case 'requests':
      renderRequestsView(main, query);
      break;
    case 'messages':
      renderMessagesView(main, query);
      break;
    case 'register':
      renderRegisterView(main);
      break;
    case 'login':
      renderLoginView(main);
      break;
    case 'profile':
      renderProfileView(main);
      break;
    case 'home':
    default:
      renderHomeView(main, query);
      break;
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

// Re-render header badges and active chat messages when store updates (e.g. demo auto-reply)
subscribe(() => {
  const { route, query } = parseHash();
  renderHeader(route);
  if (route === 'messages') {
    const activeInput = document.getElementById('chat-message-input');
    const draft = activeInput ? activeInput.value : '';
    const hadFocus = document.activeElement === activeInput;
    renderMessagesView(document.getElementById('main-content'), query);
    if (draft || hadFocus) {
      const nextInput = document.getElementById('chat-message-input');
      if (nextInput) {
        nextInput.value = draft;
        if (hadFocus) nextInput.focus();
      }
    }
  }
});

// Global modal backdrop & Escape key handling
document.getElementById('modal-root')?.addEventListener('click', (e) => {
  if (e.target.id === 'modal-root') {
    closeModal();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', renderRoute);
