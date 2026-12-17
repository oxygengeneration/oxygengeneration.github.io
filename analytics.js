(() => {
  'use strict';

  const site = 'https://oxygengeneration.github.io';
  const id = 'G-R4G7B06SKD';
  const storageKey = 'oxygen-analytics-v1';
  if (location.origin !== site || window !== window.top || document.getElementById('oxygen-consent')) return;

  // Never use the current URL, title, referrer, link labels or user input as event data.
  const pages = new Map([
    ['/', 'Beranda'], ['/index.html', 'Beranda'], ['/privacy.html', 'Privasi'],
    ['/about.html', 'Tentang'], ['/ai-assistant.html', 'Oxy AI'], ['/404.html', '404'],
    ['/insights.html', 'Insights'], ['/hub.html', 'Katalog'], ['/research.html', 'Portal ilmiah'], ['/topik.html', 'Topik lingkungan']
  ]);
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  const slug = document.querySelector('article.reading[data-slug]')?.dataset.slug;
  const article = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '') &&
    path === '/insights/'+slug+'.html' && document.querySelector('link[rel=canonical]')?.href === site+path;
  const science = document.querySelector('article.rp-paper[data-science]')?.dataset.science;
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(science || '') && path === '/research/'+science+'.html' &&
      document.querySelector('link[rel=canonical]')?.href === site+path) pages.set(path,'Publikasi ilmiah');
  if (!article && !pages.has(path)) return;

  const sections = ['services','programs','expertise','partnership','publications','projects','news',
    'assessment','events','impact','search','team','careers','contact'];
  const items = {programs:['academy','reaction','lab'],
    services:['consulting','research','training','campaign','community','reporting']};
  const params = new URLSearchParams(location.search);
  if (['admin','draft','preview','studio'].some(key => params.has(key) || params.get('section') === key)) return;
  const section = path === '/hub.html' ? sections.find(s => s === params.get('section')) : undefined;
  const item = items[section]?.find(s => s === params.get('item'));
  const context = {
    page_title: 'OxyGen | '+(article ? 'Artikel' : section || pages.get(path)),
    page_location: site+path+(section ? '?section='+section : '')+(item ? '&item='+item : ''),
    page_referrer: '', ignore_referrer: true
  };

  let frame, tag, preference, pageSent = false;
  let pending = [];
  function readChoice() {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  }
  function track(name, fields = {}) {
    if (preference !== 'yes' || !frame) return;
    if (!tag) {
      if (pending.length < 32) pending.push([name, fields]);
      return;
    }
    tag('event',name,{send_to:id,...context,...fields});
  }

  function start() {
    if (frame || preference !== 'yes') return;
    // No form, outbound link, search string or parent history changes in the tag's document.
    const host = document.createElement('iframe');
    frame = host;
    // Keep a nonzero viewport so automatic scroll measurement never treats an
    // empty, zero-height frame as a fully read page.
    host.inert = true;
    host.setAttribute('aria-hidden','true');
    host.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    host.title = 'Analitik OxyGen';
    host.referrerPolicy = 'no-referrer';
    host.src = '/analytics-frame.html';
    host.onload = () => {
      if (frame !== host || preference !== 'yes' || host.contentDocument?.title !== 'OxyGen') return;
      const win = host.contentWindow;
      const doc = host.contentDocument;
      win.dataLayer = [];
      const gtag = win.gtag = function () { win.dataLayer.push(arguments); };
      const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
      gtag('consent','default',denied);
      gtag('consent','update',{...denied,analytics_storage:'granted'});
      gtag('set',{...context,send_page_view:false,cookie_domain:'none',cookie_path:'/',
        cookie_flags:'SameSite=Lax;Secure',ads_data_redaction:true,allow_google_signals:false,allow_ad_personalization_signals:false});
      gtag('js',new Date());
      gtag('config',id,{...context,send_page_view:false,cookie_domain:'none',cookie_path:'/',
        cookie_flags:'SameSite=Lax;Secure',allow_google_signals:false,allow_ad_personalization_signals:false});
      const library = doc.createElement('script');
      library.async = true;
      library.referrerPolicy = 'no-referrer';
      library.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
      library.onload = () => {
        if (host !== frame || preference !== 'yes') return;
        tag = gtag;
        if (!pageSent) {
          pageSent = true;
          track('page_view');
          if (article) track('article_view',{article_slug:slug});
          if (items[section] && (!params.has('item') || item))
            track(section === 'programs' ? 'program_view' : 'service_view',{content_id:item || 'overview'});
        }
        for (const args of pending) track(...args);
        pending = [];
      };
      doc.head.append(library);
    };
    document.body.append(host);
  }

  function stop(removeCookies) {
    pending = [];
    tag = undefined;
    if (frame) {
      frame.contentWindow['ga-disable-'+id] = true;
      frame.remove();
      frame = undefined;
    }
    if (!removeCookies) return;
    for (const key of ['_ga','_ga_'+id.slice(2)]) {
      try {
        const expired = key+'=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie = expired;
        document.cookie = expired+'; Domain='+location.hostname;
      }
      catch { /* Storage can be blocked. The tag has already been disconnected. */ }
    }
  }

  const footer = document.querySelector('footer') || document.body.appendChild(document.createElement('footer'));
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'oxygen-cookie-settings';
  settings.textContent = 'Pengaturan cookie';
  settings.setAttribute('aria-controls','oxygen-consent');
  (footer.querySelector('.footer-bottom') || footer).append(settings);
  const banner = document.createElement('aside');
  banner.id = 'oxygen-consent';
  banner.setAttribute('aria-label','Pilihan cookie analitik');
  banner.innerHTML = '<button class="cookie-close" type="button" aria-label="Tutup tanpa mengubah pilihan">×</button>'+
    '<strong>Cookie analitik</strong><p>Izinkan Google Analytics membantu kami memahami penggunaan situs? Semua fitur tetap tersedia jika Anda menolak. <a href="/privacy.html#analitik">Privasi</a></p>'+
    '<div><button type="button" value="yes">Terima</button><button type="button" value="no">Tolak</button></div>';
  document.body.append(banner);
  function display(show) {
    banner.hidden = !show;
    settings.setAttribute('aria-expanded',String(show));
    const label = preference === 'yes' ? 'aktif' : preference === 'no' ? 'nonaktif' : 'belum dipilih';
    banner.querySelector('strong').textContent = 'Cookie analitik · '+label;
  }
  function apply(value) {
    preference = value;
    display(!['yes','no'].includes(value));
    if (value === 'yes') start();
    else stop(Boolean(frame));
  }
  let fromFooter = false;
  function closeBanner() {
    display(false);
    if (fromFooter) settings.focus({preventScroll:true});
    fromFooter = false;
  }
  settings.onclick = () => {
    fromFooter = true;
    display(true);
    banner.querySelector('[value="yes"]').focus({preventScroll:true});
  };
  banner.onclick = event => {
    if (!event.target.matches('button')) return;
    const choice = event.target.value;
    if (!choice) return closeBanner();
    try { localStorage.setItem(storageKey,choice); }
    catch {
      // A full store may still permit removing an earlier grant.
      if (choice === 'no') try { localStorage.removeItem(storageKey); } catch {}
    }
    apply(choice);
    closeBanner();
  };
  banner.onkeydown = e => {
    if (e.key === 'Escape') closeBanner();
  };
  window.addEventListener('storage', e => {
    if (e.key === storageKey || e.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(readChoice()); });

  for (const name of ['ai_chat_open','ai_message_sent','gallery_open','article_share','theme_change']) {
    document.addEventListener('oxygen:'+name, () => {
      if (name === 'article_share' && !article) return;
      if (name === 'theme_change') {
        const theme = document.documentElement.dataset.theme;
        if (theme === 'light' || theme === 'dark') track(name,{theme});
      } else track(name);
    });
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || preference !== 'yes') return;
    const link = event.target.closest('a[href]');
    if (!link || link.origin !== site) return;
    if (link.pathname === '/hub.html') {
      const target = new URLSearchParams(link.search).get('section');
      if (target === 'contact') track('consultation_click');
      if (target === 'partnership') track('partnership_click');
    } else if (/^\/resources\/[\w/-]+\.(txt|pdf)$/.test(link.pathname)) {
      track('publication_download',{file_type:link.pathname.endsWith('.pdf') ? 'pdf' : 'txt'});
    }
  });
  apply(readChoice());
})();
