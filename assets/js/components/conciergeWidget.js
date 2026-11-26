import { SITE_CONFIG } from '../config/site.js';
import { CONCIERGE_CONTENT } from '../data/concierge.js';

/**
 * Finds a curated sample concierge response for a user message.
 */
function resolveConciergeReply(text) {
  const normalized = text.toLowerCase();
  const match = CONCIERGE_CONTENT.responses.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw))
  );
  if (match) {
    return { reply: match.reply, action: match.action };
  }
  return {
    reply: CONCIERGE_CONTENT.fallbackReply,
    action: CONCIERGE_CONTENT.fallbackAction
  };
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Initializes the Private Concierge launcher and floating chat widget
 * with integrated Chat / WhatsApp channel switcher.
 */
export function initConciergeWidget({ onOpenEnquiry }) {
  const launcher = document.getElementById('concierge-launcher');
  const widget = document.getElementById('concierge-widget');
  const closeBtn = document.getElementById('concierge-close-btn');
  const messagesEl = document.getElementById('concierge-messages');
  const quickRepliesEl = document.getElementById('concierge-quick-replies');
  const form = document.getElementById('concierge-form');
  const input = document.getElementById('concierge-input');
  const chatPanel = document.getElementById('concierge-chat-panel');
  const whatsappPanel = document.getElementById('concierge-whatsapp-panel');
  const channelTabs = widget?.querySelectorAll('[data-concierge-tab]') ?? [];
  const whatsappLink = document.getElementById('concierge-whatsapp-link');

  if (!launcher || !widget) {
    return { open: () => {}, close: () => {}, isOpen: () => false };
  }

  let initialized = false;
  let replyTimer = null;

  function isOpen() {
    return widget.classList.contains('open');
  }

  function scrollToBottom() {
    if (messagesEl) {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  function appendMessage(role, text, action = null) {
    if (!messagesEl) return;

    const row = document.createElement('div');
    row.className = `concierge-msg concierge-msg--${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'concierge-bubble';
    bubble.textContent = text;

    const time = document.createElement('span');
    time.className = 'concierge-time';
    time.textContent = formatTime();

    row.appendChild(bubble);

    if (action) {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'concierge-action-btn';
      actionBtn.textContent = action.label;
      actionBtn.addEventListener('click', () => {
        if (action.type === 'scroll') {
          close();
          document.querySelector(action.target)?.scrollIntoView({ behavior: 'smooth' });
        } else if (action.type === 'enquiry') {
          close();
          onOpenEnquiry?.(action.subject || SITE_CONFIG.defaultEnquirySubject);
        }
      });
      row.appendChild(actionBtn);
    }

    row.appendChild(time);
    messagesEl.appendChild(row);
    scrollToBottom();
  }

  function showTyping() {
    if (!messagesEl) return null;
    const typing = document.createElement('div');
    typing.className = 'concierge-msg concierge-msg--bot concierge-typing';
    typing.setAttribute('aria-label', 'Maison Concierge is typing');
    typing.innerHTML =
      '<div class="concierge-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>';
    messagesEl.appendChild(typing);
    scrollToBottom();
    return typing;
  }

  function renderQuickReplies() {
    if (!quickRepliesEl) return;
    quickRepliesEl.innerHTML = CONCIERGE_CONTENT.quickReplies
      .map(
        (prompt) =>
          `<button type="button" class="concierge-chip" data-quick-reply="${prompt}">${prompt}</button>`
      )
      .join('');
  }

  function handleUserMessage(rawText) {
    const text = rawText.trim();
    if (!text) return;

    if (quickRepliesEl) quickRepliesEl.hidden = true;
    appendMessage('user', text);

    clearTimeout(replyTimer);
    const typingNode = showTyping();

    replyTimer = setTimeout(() => {
      typingNode?.remove();
      const { reply, action } = resolveConciergeReply(text);
      appendMessage('bot', reply, action);
    }, 520);
  }

  function switchTab(tabName) {
    const isChat = tabName === 'chat';
    if (chatPanel) chatPanel.hidden = !isChat;
    if (whatsappPanel) whatsappPanel.hidden = isChat;

    channelTabs.forEach((tab) => {
      const active = tab.dataset.conciergeTab === tabName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (isChat) {
      input?.focus();
    }
  }

  function open() {
    if (!initialized) {
      appendMessage('bot', CONCIERGE_CONTENT.welcomeMessage);
      renderQuickReplies();
      if (whatsappLink) {
        whatsappLink.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
          CONCIERGE_CONTENT.whatsappPanel.defaultText
        )}`;
      }
      initialized = true;
    }

    widget.classList.add('open');
    widget.setAttribute('aria-hidden', 'false');
    launcher.classList.add('is-hidden');
    launcher.setAttribute('aria-expanded', 'true');
    switchTab('chat');
  }

  function close() {
    if (!isOpen()) return;
    widget.classList.remove('open');
    widget.setAttribute('aria-hidden', 'true');
    launcher.classList.remove('is-hidden');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  launcher.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);

  quickRepliesEl?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-quick-reply]');
    if (!chip) return;
    handleUserMessage(chip.dataset.quickReply);
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input) return;
    const text = input.value;
    input.value = '';
    handleUserMessage(text);
  });

  channelTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.conciergeTab));
  });

  return { open, close, isOpen };
}
