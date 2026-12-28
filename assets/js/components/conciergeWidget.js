import { SITE_CONFIG } from '../config/site.js';
import { getLocale, subscribeLocale } from '../config/i18n.js';
import { getConciergeContent } from '../data/concierge.js';

function isMenuIntent(normalized, content) {
  return content.menuKeywords.some(
    (kw) => normalized === kw || (kw.length > 2 && normalized.startsWith(`${kw} `))
  );
}

function resolveById(id, content) {
  if (id === 'menu') {
    return {
      reply: content.menuMessage,
      action: null,
      chips: content.quickReplies
    };
  }

  const entry = content.responses.find((item) => item.id === id);
  if (!entry) return null;

  return {
    reply: entry.reply,
    action: entry.action || null,
    chips: entry.followUps || [{ id: 'menu', label: content.mainMenuLabel, style: 'ghost' }]
  };
}

function resolveConciergeReply(text, content) {
  const normalized = text.trim().toLowerCase().replace(/[!?.,]+$/g, '');

  // Quiet numeric shortcut (1-5) for anyone who types a number
  if (/^[1-5]$/.test(normalized)) {
    const pick = content.quickReplies[Number(normalized) - 1];
    if (pick) {
      return resolveById(pick.id, content);
    }
  }

  // Greetings, menu, back, help, reset -> always return to options instead of dead-ending
  if (isMenuIntent(normalized, content)) {
    return resolveById('menu', content);
  }

  // Exact match against any topic label
  const exactLabel = content.responses.find(
    (entry) => entry.label.toLowerCase() === normalized
  );
  if (exactLabel) {
    return resolveById(exactLabel.id, content);
  }

  // Keyword match
  const match = content.responses.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw))
  );
  if (match) {
    return resolveById(match.id, content);
  }

  return {
    reply: content.fallbackReply,
    action: content.fallbackAction,
    chips: content.fallbackFollowUps || content.quickReplies
  };
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Initializes the Private Concierge launcher and floating chat widget
 * with integrated Chat / WhatsApp channel switcher, tap-to-send menu chips,
 * contextual follow-ups, and a header reset control.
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

  function getContent() {
    return getConciergeContent(getLocale());
  }

  function ensureResetButton() {
    const header = widget.querySelector('.concierge-header');
    if (!header || !closeBtn) return null;

    let resetBtn = widget.querySelector('#concierge-reset-btn');
    if (!resetBtn) {
      let actions = header.querySelector('.concierge-header-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'concierge-header-actions';
        closeBtn.parentNode?.insertBefore(actions, closeBtn);
        actions.appendChild(closeBtn);
      }

      resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.id = 'concierge-reset-btn';
      resetBtn.className = 'concierge-reset';
      resetBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
      actions.insertBefore(resetBtn, closeBtn);
      resetBtn.addEventListener('click', resetChat);
    }

    const label = getContent().resetLabel;
    resetBtn.setAttribute('aria-label', label);
    resetBtn.setAttribute('title', label);
    return resetBtn;
  }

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
          const targetEl = document.querySelector(action.target);
          close();
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          } else if (action.fallbackHref) {
            window.location.href = action.fallbackHref;
          }
        } else if (action.type === 'enquiry') {
          close();
          onOpenEnquiry?.(action.subject || SITE_CONFIG.defaultEnquirySubject);
        } else if (action.type === 'whatsapp') {
          switchTab('whatsapp');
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

  function renderChips(chips) {
    if (!quickRepliesEl) return;
    const list = Array.isArray(chips) && chips.length ? chips : getContent().quickReplies;
    quickRepliesEl.innerHTML = '';
    list.forEach((chip) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = chip.style === 'ghost' ? 'concierge-chip concierge-chip--ghost' : 'concierge-chip';
      btn.dataset.chipId = chip.id || '';
      btn.dataset.chipLabel = chip.label;
      btn.textContent = chip.label;
      quickRepliesEl.appendChild(btn);
    });
    quickRepliesEl.hidden = false;
    scrollToBottom();
  }

  function syncWhatsAppLink() {
    const content = getContent();
    if (whatsappLink) {
      whatsappLink.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        content.whatsappPanel.defaultText
      )}`;
    }
  }

  function respondWith(result) {
    clearTimeout(replyTimer);
    if (quickRepliesEl) quickRepliesEl.hidden = true;
    const typingNode = showTyping();

    replyTimer = setTimeout(() => {
      typingNode?.remove();
      appendMessage('bot', result.reply, result.action);
      renderChips(result.chips);
    }, 380);
  }

  function handleUserMessage(rawText, chipId = '') {
    const text = rawText.trim();
    if (!text) return;

    if (chipId === 'whatsapp') {
      switchTab('whatsapp');
      return;
    }

    appendMessage('user', text);

    const content = getContent();
    const resolved = chipId ? resolveById(chipId, content) : resolveConciergeReply(text, content);
    respondWith(resolved || resolveConciergeReply(text, content));
  }

  function resetChat() {
    clearTimeout(replyTimer);
    const content = getContent();
    if (messagesEl) messagesEl.innerHTML = '';
    appendMessage('bot', content.welcomeMessage);
    renderChips(content.quickReplies);
    switchTab('chat');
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
    ensureResetButton();
    if (!initialized) {
      syncWhatsAppLink();
      resetChat();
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

  ensureResetButton();
  launcher.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);

  quickRepliesEl?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chip-label]');
    if (!chip) return;
    handleUserMessage(chip.dataset.chipLabel, chip.dataset.chipId);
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

  subscribeLocale(() => {
    ensureResetButton();
    syncWhatsAppLink();
    if (initialized) {
      resetChat();
    }
  });

  return { open, close, isOpen };
}
