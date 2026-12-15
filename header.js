(() => {
  'use strict';

  const header = document.querySelector('[data-site-header]');
  const media = matchMedia('(prefers-color-scheme: dark)');
  const toggle = document.createElement('button');
  toggle.className = 'theme-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Mode gelap');
  let choice;
  try { choice = localStorage.getItem('oxygen-theme'); } catch {}

  function applyTheme() {
    const dark = choice ? choice === 'dark' : media.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? 'Gunakan tema terang' : 'Gunakan tema gelap';
    toggle.textContent = dark ? '☀' : '☾';
  }
  toggle.addEventListener('click', () => {
    choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    document.dispatchEvent(new Event('oxygen:theme_change'));
    try { localStorage.setItem('oxygen-theme', choice); } catch {}
  });
  media.addEventListener('change', applyTheme);
  applyTheme();
  document.querySelector('.nav-actions, .hub-nav nav, .simple-page')?.prepend(toggle);
  if (!header) return;

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY >= 50);
  }

  updateHeader();
  header.classList.add('header-ready');
  window.addEventListener('scroll', () => {
    header.classList.add('header-interacted');
    updateHeader();
  }, {passive: true});
  window.addEventListener('pageshow', updateHeader);
})();
