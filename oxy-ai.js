import {maxQuestionLength, searchKnowledge, publicAnswer} from './oxy-knowledge.js';
import {endpoint, turnstileSiteKey} from './oxy-ai-config.js';

const base = new URL('./', import.meta.url);
const storageKey = 'oxygen-assistant-v1';
const canUseOnline = /^https:\/\/[^\s]+$/.test(endpoint) && Boolean(turnstileSiteKey);
const labels = {
  id: {
    open: 'Buka Oxy AI', close: 'Tutup', reset: 'Reset chat', copy: 'Salin jawaban', copied: 'Jawaban disalin.',
    copyError: 'Salin teks jawaban secara manual.', send: 'Kirim', input: 'Pertanyaan', placeholder: 'Tanya tentang OxyGen…',
    local: 'FAQ lokal · tanpa AI generatif', online: 'Daring · AI memilih sumber terverifikasi',
    onlineConsent: 'Izinkan pengiriman pertanyaan ini ke layanan daring', loading: 'Mencari sumber…',
    welcome: 'Tanyakan tentang program, materi, atau cara terlibat bersama OxyGen.',
    history: 'Riwayat percakapan',
    source: 'Lihat sumber', fallback: 'Layanan daring tidak tersedia. Jawaban ini berasal dari FAQ lokal.',
    dedicated: 'Halaman Oxy AI', questions: ['Apa saja program OxyGen?', 'Bagaimana menjadi relawan?', 'Di mana saya bisa mengunduh checklist?']
  },
  en: {
    open: 'Open Oxy AI', close: 'Close', reset: 'Reset chat', copy: 'Copy answer', copied: 'Answer copied.',
    copyError: 'Copy the answer text manually.', send: 'Send', input: 'Question', placeholder: 'Ask about OxyGen…',
    local: 'Local FAQ · no generative AI', online: 'Online · AI selects a verified source',
    onlineConsent: 'Allow this question to be sent to the online service', loading: 'Finding a source…',
    welcome: 'Ask about OxyGen programs, materials, or ways to get involved.',
    history: 'Conversation history',
    source: 'View source', fallback: 'The online service is unavailable. This answer comes from the local FAQ.',
    dedicated: 'Oxy AI page', questions: ['What programs does OxyGen offer?', 'How can I volunteer?', 'Where can I download the checklist?']
  }
};

let language = 'id';
let messages = [];
try {
  const saved = JSON.parse(sessionStorage.getItem(storageKey));
  if (saved?.language === 'en') language = 'en';
  if (Array.isArray(saved?.messages)) {
    messages = saved.messages.filter(item => item && ['user', 'assistant'].includes(item.role) &&
      typeof item.text === 'string' && item.text.length <= 4000).slice(-40);
  }
} catch {
  // The assistant still works when browser storage is unavailable.
}

function save() {
  try { sessionStorage.setItem(storageKey, JSON.stringify({language, messages})); } catch { /* optional storage */ }
}

const widget = document.createElement('aside');
widget.className = 'oxy-ai';
widget.innerHTML = `
  <button class="oxy-ai-launch" type="button" aria-expanded="false" aria-controls="oxy-ai-panel">Oxy AI</button>
  <section class="oxy-ai-panel" id="oxy-ai-panel" aria-labelledby="oxy-ai-title" hidden inert>
    <header class="oxy-ai-head">
      <div><h2 id="oxy-ai-title">Oxy AI</h2><p>Environmental Intelligence Assistant</p></div>
      <button class="oxy-ai-close" type="button"></button>
    </header>
    <div class="oxy-ai-tools">
      <label><span class="oxy-ai-sr">Bahasa / Language</span><select class="oxy-ai-language"><option value="id">Indonesia</option><option value="en">English</option></select></label>
      <button class="oxy-ai-reset" type="button"></button>
      <a class="oxy-ai-page"></a>
    </div>
    <p class="oxy-ai-mode"></p>
    <div class="oxy-ai-quick"></div>
    <div class="oxy-ai-log" role="log" aria-live="polite" aria-relevant="additions text" tabindex="0"></div>
    <p class="oxy-ai-status" role="status"></p>
    <label class="oxy-ai-permission" hidden><input type="checkbox"> <span></span></label>
    <div class="oxy-ai-challenge" hidden></div>
    <form class="oxy-ai-form">
      <label class="oxy-ai-sr" for="oxy-ai-question"></label>
      <input id="oxy-ai-question" name="question" autocomplete="off" required>
      <button type="submit"></button>
    </form>
  </section>`;
document.body.append(widget);

const find = selector => widget.querySelector(selector);
const launch = find('.oxy-ai-launch');
const close = find('.oxy-ai-close');
const panel = find('.oxy-ai-panel');
const log = find('.oxy-ai-log');
const status = find('.oxy-ai-status');
const form = find('form');
const input = form.elements.question;
const send = form.querySelector('button');
const permission = find('.oxy-ai-permission input');
const challenge = find('.oxy-ai-challenge');
const select = find('select');
const quick = find('.oxy-ai-quick');
const t = () => labels[language];
input.maxLength = maxQuestionLength;
select.value = language;
find('.oxy-ai-permission').hidden = !canUseOnline;
find('.oxy-ai-page').href = new URL('ai-assistant.html', base);
find('.oxy-ai-page').hidden = location.pathname.endsWith('/ai-assistant.html');

let lastFocus;
let pending = false;
let generation = 0;
let browserProvider;
let widgetId;
let token = '';
let catalogRequest;

function trustedLink(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value, base);
    return url.origin === base.origin && (['about.html', 'hub.html'].some(file => url.pathname === new URL(file, base).pathname)
      || /^insights\/[a-z0-9-]+\.html$/.test(url.pathname.slice(base.pathname.length)))
      ? url.href : null;
  } catch { return null; }
}

function showMessage(message) {
  const row = document.createElement('article');
  row.className = 'oxy-ai-message oxy-ai-' + message.role;
  const content = document.createElement('p');
  content.textContent = message.text;
  row.append(content);
  if (message.role === 'assistant') {
    const controls = document.createElement('div');
    controls.className = 'oxy-ai-message-tools';
    const mode = document.createElement('small');
    mode.textContent = message.online ? t().online : t().local;
    controls.append(mode);
    const href = trustedLink(message.href);
    if (href) {
      const source = document.createElement('a');
      source.href = href;
      source.textContent = t().source;
      controls.append(source);
    }
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = t().copy;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message.text);
        status.textContent = t().copied;
      } catch { status.textContent = t().copyError; }
    });
    controls.append(copy);
    row.append(controls);
  }
  log.append(row);
  log.scrollTop = log.scrollHeight;
}

function render() {
  panel.lang = language;
  log.setAttribute('aria-label', t().history);
  launch.setAttribute('aria-label', t().open);
  close.textContent = t().close;
  find('.oxy-ai-reset').textContent = t().reset;
  find('.oxy-ai-page').textContent = t().dedicated;
  find('.oxy-ai-mode').textContent = permission.checked ? t().online : t().local;
  find('.oxy-ai-permission span').textContent = t().onlineConsent;
  form.querySelector('label').textContent = t().input;
  input.placeholder = t().placeholder;
  send.textContent = t().send;
  quick.replaceChildren(...t().questions.map(question => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = question;
    button.addEventListener('click', () => ask(question));
    return button;
  }));
  log.replaceChildren();
  if (!messages.length) {
    const welcome = document.createElement('p');
    welcome.textContent = t().welcome;
    log.append(welcome);
  }
  messages.forEach(showMessage);
}

function open(trigger) {
  lastFocus = trigger;
  if (panel.hidden) document.dispatchEvent(new Event('oxygen:ai_chat_open'));
  panel.hidden = false;
  panel.inert = false;
  launch.hidden = true;
  launch.setAttribute('aria-expanded', 'true');
  input.focus();
}

function dismiss() {
  panel.inert = true;
  panel.hidden = true;
  launch.hidden = false;
  launch.setAttribute('aria-expanded', 'false');
  (lastFocus || launch).focus();
}

function loadCatalog() {
  catalogRequest ??= fetch(new URL('data/content.json', base), {
    signal: AbortSignal.timeout(4000)
  }).then(response => response.ok ? response.json() : []).then(async rows => {
    try {
      const {publishedArticles} = await import('./article-index.js');
      return rows.concat(await publishedArticles());
    } catch { return rows; }
  }).catch(() => {
    catalogRequest = undefined;
    return [];
  });
  return catalogRequest;
}

async function startChallenge() {
  if (!browserProvider) {
    browserProvider = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = () => {
        if (!window.turnstile) { reject(new Error('Challenge unavailable')); return; }
        window.turnstile.ready(() => resolve(window.turnstile));
      };
      script.onerror = reject;
      document.head.append(script);
    });
  }
  const turnstile = await browserProvider;
  if (!permission.checked || widgetId !== undefined) return;
  widgetId = turnstile.render(challenge, {
    sitekey: turnstileSiteKey, size: 'compact', action: 'oxy_ai', callback: value => { token = value; },
    'expired-callback': () => { token = ''; }, 'error-callback': () => { token = ''; }
  });
}

async function ask(text) {
  if (pending || !text.trim() || text.length > maxQuestionLength) return;
  const ownGeneration = ++generation;
  const useOnline = canUseOnline && permission.checked;
  const selectedLanguage = language;
  const strings = t();
  pending = true;
  send.disabled = true;
  status.textContent = strings.loading;
  messages.push({role: 'user', text});
  document.dispatchEvent(new Event('oxygen:ai_message_sent'));
  input.value = '';
  render();
  save();

  const candidates = searchKnowledge(text, await loadCatalog());
  let entry = candidates[0];
  let online = false;
  let fallback = false;
  if (ownGeneration !== generation) return;
  if (useOnline && permission.checked) {
    try {
      if (!token) throw new Error('Challenge pending');
      const currentToken = token;
      token = '';
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({question: text, language: selectedLanguage, token: currentToken}),
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw new Error('Online unavailable');
      const result = await response.json();
      online = result.mode === 'assisted' && candidates.some(item => item.id === result.id);
      if (online) entry = candidates.find(item => item.id === result.id);
      else fallback = true;
    } catch {
      fallback = true;
    } finally {
      if (ownGeneration === generation) {
        if (widgetId !== undefined) window.turnstile.reset(widgetId);
        permission.checked = false;
        challenge.hidden = true;
      }
    }
  }
  if (ownGeneration !== generation) return;
  messages.push({role: 'assistant', ...publicAnswer(entry, selectedLanguage), online});
  messages = messages.slice(-40);
  save();
  pending = false;
  send.disabled = false;
  render();
  status.textContent = fallback ? strings.fallback : '';
}

launch.addEventListener('click', () => open(launch));
const pageTrigger = document.querySelector('[data-open-oxy-ai]');
if (pageTrigger) {
  pageTrigger.hidden = false;
  pageTrigger.addEventListener('click', () => open(pageTrigger));
}
close.addEventListener('click', dismiss);
panel.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.stopPropagation();
    dismiss();
  }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  ask(input.value.trim());
});
select.addEventListener('change', () => {
  language = select.value;
  save();
  render();
});
find('.oxy-ai-reset').addEventListener('click', () => {
  generation++;
  messages = [];
  pending = false;
  permission.checked = false;
  challenge.hidden = true;
  token = '';
  if (widgetId !== undefined) window.turnstile.reset(widgetId);
  input.value = '';
  send.disabled = false;
  status.textContent = '';
  save();
  render();
  input.focus();
});
permission.addEventListener('change', () => {
  challenge.hidden = !permission.checked;
  find('.oxy-ai-mode').textContent = permission.checked ? t().online : t().local;
  if (permission.checked) startChallenge().catch(() => { status.textContent = t().fallback; });
});
render();
