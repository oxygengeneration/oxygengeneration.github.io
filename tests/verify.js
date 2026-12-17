'use strict';

const output = document.getElementById('results');
const fixtures = document.getElementById('fixtures');
const project = new URL('../', location.href);
const lines = [];
let failures = 0;

function check(condition, description) {
  if (!condition) throw new Error(description);
}

async function run(name, test) {
  try {
    await test();
    lines.push('LULUS ' + name);
  } catch (error) {
    failures++;
    lines.push('GAGAL ' + name + ' — ' + error.message);
  } finally {
    fixtures.replaceChildren();
    output.textContent = lines.join('\n');
  }
}

async function read(path) {
  const response = await fetch(new URL(path, project));
  check(response.ok, path + ' tidak dapat dimuat');
  return response.text();
}

function frame(path, {width = 1280, html, scripts = true} = {}) {
  return new Promise((resolve, reject) => {
    const element = document.createElement('iframe');
    element.width = width;
    element.height = 850;
    if (!scripts) element.setAttribute('sandbox', 'allow-same-origin');
    element.onload = () => resolve(element.contentDocument);
    element.onerror = reject;
    if (html === undefined) element.src = new URL(path, project);
    else element.srcdoc = html.replace('<head>', '<head><base href="' + project.href + '">');
    fixtures.append(element);
  });
}

async function waitFor(predicate) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = predicate();
    if (result) return result;
    await new Promise(resolve => setTimeout(resolve, 40));
  }
  throw new Error('Elemen atau respons yang diharapkan tidak muncul');
}

function key(document, element, value) {
  element.dispatchEvent(new document.defaultView.KeyboardEvent('keydown', {key: value, bubbles: true}));
}

async function verify() {
  const [index, hub] = await Promise.all(['index.html', 'hub.html'].map(read));
  const catalogSource = await read('catalog.js');
  const catalog = JSON.parse(await read('data/content.json'));
  const validate = new Function(catalogSource + '\nreturn OxyGenCatalog.validate;')();
  const hubSource = await read('hub.js');
  const sections = new Function(hubSource.split('const params=')[0] + '\nreturn Object.keys(sections);')();
  const additionalPages = await Promise.all(['about.html', 'privacy.html', '404.html', 'ai-assistant.html'].map(async path => [path, await read(path)]));
  const sources = [['index.html', index], ['hub.html', hub], ...additionalPages];
  const pages = new Map(sources.map(([path, source]) =>
    [path, new DOMParser().parseFromString(source, 'text/html')]));

  for (const [path, source] of sources) {
    await run('struktur HTML, ID, kontrol dan referensi ' + path, async () => {
      const page = pages.get(path);
      const links = page.querySelectorAll('footer a[href*="oxygen-cms."]');
      check(links.length === 1 && links[0].href === 'https://oxygen-cms.oxygenreactiono2.workers.dev/' &&
        links[0].relList.contains('noreferrer') && links[0].textContent === 'Login Redaksi', 'Tautan redaksi tidak sesuai');
      check(page.doctype?.name === 'html' && page.documentElement.lang === 'id', 'Doctype atau bahasa tidak valid');
      check(page.title && page.querySelectorAll('main').length === 1 && page.querySelectorAll('h1').length === 1, 'Struktur utama tidak valid');
      check(page.querySelector('meta[name=viewport]') && page.querySelector('meta[charset]'), 'Metadata dasar tidak lengkap');
      check(source.match(/<main\b/gi)?.length === 1 && source.match(/<\/main>/gi)?.length === 1, 'Tag main tidak berpasangan');
      const ids = [...page.querySelectorAll('[id]')].map(element => element.id);
      check(ids.length === new Set(ids).size, 'ID HTML ganda');
      for (const button of page.querySelectorAll('button[aria-controls]')) {
        check(page.getElementById(button.getAttribute('aria-controls')), 'Target kontrol tidak ditemukan');
      }
      for (const image of page.images) {
        check(image.hasAttribute('alt') && image.src && image.width && image.height, 'Metadata gambar tidak lengkap');
      }
      const values = new Set([...page.querySelectorAll('[href], [src]')].map(element =>
        element.getAttribute('href') ?? element.getAttribute('src')));
      for (const element of page.querySelectorAll('[srcset], [imagesrcset]')) {
        const candidates = element.getAttribute('srcset') || element.getAttribute('imagesrcset');
        for (const candidate of candidates.split(',')) values.add(candidate.trim().split(/\s+/)[0]);
      }
      const assets = new Set();
      for (const value of values) {
        const url = new URL(value, new URL(path, project));
        if (url.origin !== project.origin) continue;
        const target = new URL('.', url).href === project.href ? url.pathname.split('/').at(-1) : '';
        if (url.hash) check(pages.get(target)?.getElementById(url.hash.slice(1)), 'Anchor rusak ' + value);
        if (url.searchParams.has('section')) {
          const section = url.searchParams.get('section');
          const item = url.searchParams.get('item');
          check(sections.includes(section), 'Bagian tidak dikenal ' + value);
          check(!item || catalog.some(row => row.kind === section && row.slug === item), 'Rute detail rusak ' + value);
        }
        url.hash = '';
        url.search = '';
        assets.add(url.href);
      }
      await Promise.all([...assets].map(async url => check((await fetch(url)).ok, 'Referensi tidak dapat dimuat ' + url)));
    });
  }
  await run('Oxy AI tersedia pada semua halaman situs', async () => {
    for (const [path] of sources) {
      const doc = await frame(path);
      check(doc.querySelector('.oxy-ai-launch'), 'Tombol Oxy AI hilang di ' + path);
      check(doc.querySelector('.oxy-ai-panel').hidden, 'Panel terbuka saat halaman dimuat');
      fixtures.replaceChildren();
    }
  });
  await run('Oxy AI Dark Glass pada desktop dan ponsel', async () => {
    for (const width of [1440, 390]) {
      const doc = await frame('index.html', {width});
      const headerColor = doc.defaultView.getComputedStyle(doc.querySelector('.navbar')).color;
      doc.querySelector('.oxy-ai-launch').click();
      const panel = doc.querySelector('.oxy-ai-panel');
      const css = doc.defaultView.getComputedStyle(panel);
      const bounds = panel.getBoundingClientRect();
      const input = panel.querySelector('.oxy-ai-form input');
      const submit = panel.querySelector('.oxy-ai-form button');
      check(input.offsetHeight >= 32 && input.offsetHeight <= 36 && input.offsetHeight === submit.offsetHeight
        && submit.offsetWidth < 60, 'Ukuran kolom pesan dan Kirim pada ' + width);
      check(bounds.left >= 0 && bounds.right <= doc.documentElement.clientWidth &&
        bounds.height < 850 && bounds.bottom <= 850, 'Panel terpotong pada lebar ' + width);
      check(css.borderTopLeftRadius === '18px' && css.color === 'rgb(225, 242, 233)', 'Token glass tidak terpasang');
      check(css.backgroundColor === 'rgba(9, 28, 27, 0.85)' && css.backdropFilter === 'blur(20px) saturate(1.4)', 'Lapisan glass tidak terpasang');
      check(doc.defaultView.getComputedStyle(panel.querySelector('h2')).fontSize === '16px', 'Ukuran judul keliru');
      check(doc.defaultView.getComputedStyle(doc.querySelector('.navbar')).color === headerColor, 'Tema chatbot mengubah header situs');
      if (!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        check(css.transitionDuration.split(',').every(value => value.trim() === '0.25s'), 'Durasi transisi bukan 250 ms');
      } else {
        check(css.transitionDuration === '0s', 'Preferensi pengurangan animasi diabaikan');
      }
      panel.querySelector('.oxy-ai-close').click();
      check(panel.hidden && panel.inert && doc.activeElement.classList.contains('oxy-ai-launch'), 'Fokus tidak dipulihkan saat menutup');
      fixtures.replaceChildren();
    }
  });
  await run('Oxy AI, FAQ lokal bilingual, salin, riwayat dan reset', async () => {
    const doc = await frame('ai-assistant.html', {width: 390});
    const launcher = doc.querySelector('.oxy-ai-launch');
    const panel = doc.querySelector('.oxy-ai-panel');
    launcher.click();
    check(!panel.hidden && doc.activeElement.id === 'oxy-ai-question', 'Fokus tidak masuk ke chat');
    check(panel.getBoundingClientRect().right <= doc.documentElement.clientWidth, 'Panel keluar viewport');
    check(doc.querySelector('.oxy-ai-mode').textContent.includes('tanpa AI generatif'), 'Mode lokal tidak dilabeli');
    const quick = () => panel.querySelector('.oxy-ai-quick button');
    quick().click();
    check(panel.querySelector('.oxy-ai-status').textContent.includes('Mencari'), 'Indikator loading tidak muncul');
    const answer = await waitFor(() => panel.querySelector('.oxy-ai-assistant'));
    check(answer.textContent.includes('OxyGen Academy') && answer.querySelector('a').href.endsWith('section=programs'), 'Jawaban tidak memiliki sumber program');
    let copied;
    Object.defineProperty(doc.defaultView.navigator, 'clipboard', {
      configurable: true, value: {writeText: async value => { copied = value; }}
    });
    answer.querySelector('button').click();
    await waitFor(() => copied?.includes('OxyGen Academy'));
    const selector = panel.querySelector('.oxy-ai-language');
    selector.value = 'en';
    selector.dispatchEvent(new Event('change'));
    quick().click();
    await waitFor(() => panel.querySelectorAll('.oxy-ai-assistant').length === 2);
    check(panel.querySelector('.oxy-ai-assistant:last-child').textContent.includes('has three programs'), 'Jawaban Inggris tidak tersedia');
    const input = panel.querySelector('input[name=question]');
    input.value = 'Give me verified statistics and citations';
    panel.querySelector('form').requestSubmit();
    await waitFor(() => panel.querySelectorAll('.oxy-ai-assistant').length === 3);
    check(panel.querySelector('.oxy-ai-assistant:last-child').textContent.includes('could not verify'), 'Informasi tanpa sumber tidak ditolak');
    key(doc, input, 'Escape');
    check(panel.hidden && doc.activeElement === launcher, 'Escape tidak memulihkan fokus');
    const next = await frame('about.html');
    next.querySelector('.oxy-ai-launch').click();
    check(next.querySelectorAll('.oxy-ai-assistant').length === 3, 'Riwayat sesi hilang');
    next.querySelector('.oxy-ai-reset').click();
    check(next.querySelectorAll('.oxy-ai-message').length === 0, 'Reset tidak menghapus riwayat');
    next.defaultView.sessionStorage.removeItem('oxygen-assistant-v1');
  });
  await run('Oxy AI Worker menolak permintaan tidak sah dan memverifikasi kandidat', async () => {
    const {default: worker, DailyQuota} = await import('../worker/assistant.js');
    const origin = 'https://oxygengeneration.github.io';
    const env = {
      PROVIDER: 'cloudflare', WORKERS_AI_MODEL: 'mock-model', TURNSTILE_SECRET: 'mock',
      ALLOWED_ORIGINS: origin, DAILY_LIMIT: '2',
      CHAT_RATE: {limit: async () => ({success: true})},
      AI: {run: async () => ({response: 'programs'})}
    };
    const storage = new Map();
    const quota = new DailyQuota({storage: {transaction: fn => fn({
      get: key => storage.get(key), put: (key, value) => storage.set(key, value)
    })}});
    env.DAILY_QUOTA = {idFromName: value => value, get: () => ({
      fetch: (url, options) => quota.fetch(new Request(url, options))
    })};
    const request = (data, from = origin, method = 'POST') => {
      const payload = new Request('https://worker.test/api/chat', {
        method, body: method === 'POST' ? JSON.stringify(data) : undefined
      });
      return {url: payload.url, method, body: payload.body, headers: new Headers({
        Origin: from, 'CF-Connecting-IP': '192.0.2.1', 'Content-Type': 'application/json'
      })};
    };
    const data = {question: 'Apa program OxyGen?', language: 'id', token: 'proof'};
    check((await worker.fetch(request(data, 'https://example.invalid'), env)).status === 403, 'Origin di luar allowlist diterima');
    check((await worker.fetch(request(null, origin, 'OPTIONS'), env)).status === 204, 'Preflight gagal');
    check((await worker.fetch(request(data), {...env, PROVIDER: 'disabled'})).status === 503, 'Provider disabled dapat dipakai');
    check((await worker.fetch(request({...data, question: 'a'.repeat(501)}), env)).status === 400, 'Input panjang diterima');
    check((await worker.fetch(request({...data, extra: 'a'.repeat(13000)}), env)).status === 400, 'Body besar diterima');
    check((await worker.fetch(request(data), {...env, CHAT_RATE: {limit: async () => ({success: false})}})).status === 429, 'Rate limit tidak berlaku');
    const realFetch = window.fetch;
    try {
      window.fetch = async url => {
        check(String(url).startsWith('https://challenges.cloudflare.com/'), 'Permintaan eksternal tidak dimock');
        return Response.json({success: false});
      };
      check((await worker.fetch(request(data), env)).status === 403, 'Turnstile gagal tidak ditolak');
      window.fetch = async () => Response.json({success: true, hostname: 'oxygengeneration.github.io', action: 'oxy_ai'});
      check((await worker.fetch(request({...data, question: 'Give statistics'}), env)).status === 200 && storage.size === 0, 'Pertanyaan tanpa sumber memakai kuota');
      const assisted = await (await worker.fetch(request(data), env)).json();
      check(assisted.mode === 'assisted' && assisted.id === 'programs', 'Pilihan sumber valid ditolak');
      env.AI.run = async () => ({response: 'A fabricated answer'});
      const local = await (await worker.fetch(request(data), env)).json();
      check(local.mode === 'local' && local.id === null, 'Teks bebas provider lolos');
      check((await worker.fetch(request(data), env)).status === 429, 'Kuota harian tidak berlaku');

      storage.clear();
      window.fetch = async (url, options) => {
        if (String(url).startsWith('https://challenges.cloudflare.com/')) {
          return Response.json({success: true, hostname: 'oxygengeneration.github.io', action: 'oxy_ai'});
        }
        check(url === 'https://api.openai.com/v1/responses', 'Endpoint alternatif tidak sesuai');
        const sent = JSON.parse(options.body);
        check(options.headers.Authorization === 'Bearer mock-openai' && sent.store === false &&
          sent.model === 'mock-openai-model', 'Konfigurasi server OpenAI keliru');
        return Response.json({status: 'completed', output: [
          {type: 'message', content: [{type: 'output_text', text: 'programs'}]}
        ]});
      };
      const alternate = await (await worker.fetch(request(data), {
        ...env, PROVIDER: 'openai', OPENAI_API_KEY: 'mock-openai', OPENAI_MODEL: 'mock-openai-model'
      })).json();
      check(alternate.mode === 'assisted' && alternate.id === 'programs', 'Adapter OpenAI tidak memilih sumber sah');
    } finally { window.fetch = realFetch; }
  });

  await run('sintaks semua skrip situs', async () => {
    for (const path of ['catalog.js', 'home.js', 'hub.js', 'script.js', 'header.js']) new Function(await read(path));
  });
  await run('JSON, skema, slug, gambar dan dokumen katalog', async () => {
    validate(catalog);
    await Promise.all(catalog.flatMap(item => [item.url, item.image]).filter(Boolean).map(async path => {
      check((await fetch(new URL(path, project))).ok, 'Aset katalog tidak dapat dimuat ' + path);
    }));
    check((await read('resources/checklist-aksi.txt')).includes('Nama kegiatan'), 'Checklist tidak terbaca');
  });
  await run('dimensi header WebP hero dan program sesuai metadata', async () => {
    const dimensions = new Map([
      ['assets/programs/academy-kelas-640w.webp', [640, 433]],
      ['assets/programs/reaction-pemilahan-640w.webp', [640, 427]],
      ['assets/programs/lab-peralatan-640w.webp', [640, 452]],
      ['assets/hero/hero-main.webp', [1920, 1080]],
      ['assets/hero/hero-main-640w.webp', [640, 360]],
      ['assets/hero/hero-main-960w.webp', [960, 540]]
    ]);
    for (const item of catalog) {
      if (item.image?.endsWith('.webp') && item.imageWidth) {
        dimensions.set(item.image, [item.imageWidth, item.imageHeight]);
      }
    }
    await Promise.all([...dimensions].map(async ([path, [width, height]]) => {
      const response = await fetch(new URL(path, project));
      const bytes = new DataView(await response.arrayBuffer());
      check(response.ok && bytes.byteLength >= 30 && bytes.getUint32(0) === 0x52494646 &&
        bytes.getUint32(8) === 0x57454250, 'Ekspor WebP tidak valid ' + path);
      const chunk = bytes.getUint32(12);
      let actual;
      if (chunk === 0x56503858) { // VP8X
        const dimension = offset => 1 + bytes.getUint16(offset, true) + bytes.getUint8(offset + 2) * 65536;
        actual = [dimension(24), dimension(27)];
      } else if (chunk === 0x56503820) { // VP8
        actual = [bytes.getUint16(26, true) & 0x3fff, bytes.getUint16(28, true) & 0x3fff];
      } else if (chunk === 0x5650384c) { // VP8L
        const packed = bytes.getUint32(21, true);
        actual = [(packed & 0x3fff) + 1, ((packed >>> 14) & 0x3fff) + 1];
      }
      check(actual?.[0] === width && actual[1] === height, 'Dimensi tidak sesuai ' + path);
    }));
  });
  await run('layanan, kategori, pencarian dan detail', async () => {
    const doc = await frame('hub.html?section=services');
    await waitFor(() => doc.querySelector('.hub-card'));
    check(doc.querySelectorAll('.hub-card').length === 6, 'Jumlah layanan berbeda');
    const category = doc.querySelector('.filters select');
    category.selectedIndex = 1;
    category.dispatchEvent(new Event('change'));
    check(doc.querySelectorAll('.hub-card').length > 0 && doc.querySelectorAll('.hub-card').length < 6, 'Filter kategori gagal');
    category.selectedIndex = 0;
    const query = doc.querySelector('input[type=search]');
    query.value = 'Consulting';
    query.dispatchEvent(new Event('input'));
    check(doc.querySelectorAll('.hub-card').length === 1, 'Pencarian layanan gagal');
    const detail = await frame(doc.querySelector('.hub-card a').getAttribute('href'));
    check((await waitFor(() => detail.querySelector('.detail h2'))).textContent === 'Consulting', 'Judul detail berbeda');
    query.value = 'hasil-fiktif';
    query.dispatchEvent(new Event('input'));
    check(doc.querySelector('.hub-grid').textContent.includes('Belum ada konten'), 'Pesan pencarian kosong tidak muncul');
  });
  await run('pencarian global dan tautan dokumen publikasi', async () => {
    const doc = await frame('hub.html?section=search');
    await waitFor(() => doc.querySelector('.hub-card'));
    const articles = JSON.parse(await read('data/articles.json'));
    check(doc.querySelectorAll('.hub-card').length === catalog.length + articles.length, 'Pencarian global tidak mencakup katalog dan artikel');
    const detail = await frame('hub.html?section=publications&item=checklist');
    const link = await waitFor(() => detail.querySelector('.detail .action'));
    check(link.href.endsWith('/resources/checklist-aksi.txt'), 'Tujuan dokumen keliru');
  });
  await run('pencarian dari tautan, judul detail, dan konten terkait', async () => {
    const search = await frame('hub.html?section=search&q=Consulting');
    await waitFor(() => search.querySelector('.hub-card'));
    check(search.querySelectorAll('.hub-card').length === 1 && search.querySelector('input[type=search]').value === 'Consulting', 'Parameter pencarian diabaikan');
    check(search.querySelector('meta[name=robots]').content === 'noindex,follow', 'Hasil pencarian dapat terindeks');
    const detail = await frame('hub.html?section=programs&item=lab');
    await waitFor(() => detail.querySelector('.hub-related a'));
    check(detail.title === 'OxyGen Lab | OxyGen' && detail.getElementById('crumb').textContent.includes('OxyGen Lab'), 'Metadata atau breadcrumb detail keliru');
    check(detail.querySelector('link[rel=canonical]').href.endsWith('?section=programs&item=lab'), 'Canonical detail keliru');
    check(!detail.querySelector('figcaption') && detail.querySelector('main img[alt]').alt, 'Periksa keterangan dan alt foto');
  });
  await run('lightbox dokumentasi dan pemulihan fokus', async () => {
    const doc = await frame('index.html');
    const cards=[...doc.querySelectorAll('a.activity-card')];
    check(cards.length===6 && new Set(cards.map(a=>a.href)).size===6,'Foto galeri unik');
    check(cards.every(a=>a.href.endsWith('.webp') && a.querySelector('img').alt),'Foto galeri baru');
    for (const trigger of cards) {
      trigger.focus();
      trigger.click();
      const dialog = doc.getElementById('gallery-dialog');
      check(dialog.open && dialog.querySelector('img').src === trigger.href, 'Foto lightbox berbeda');
      dialog.querySelector('button').click();
      await waitFor(() => !dialog.open && !dialog.querySelector('img') && doc.activeElement === trigger);
    }
  });
  await run('semua bagian hub dan detail katalog dapat digunakan', async () => {
    for (const section of sections) {
      const doc = await frame('hub.html?section=' + section);
      await waitFor(() => doc.getElementById('tabs')?.children.length === sections.length &&
        doc.getElementById('content')?.textContent.trim() &&
        !doc.getElementById('content').textContent.includes('Memuat katalog'));
      check(doc.querySelector('[aria-current=page]')?.href.endsWith('section=' + section), 'Tab aktif keliru untuk ' + section);
      fixtures.replaceChildren();
    }
    for (const item of catalog) {
      const doc = await frame('hub.html?section=' + item.kind + '&item=' + item.slug);
      const title = await waitFor(() => doc.querySelector(item.kind === 'expertise' ? 'main:has(.expertise-summary) h1' : '.detail h2'));
      check(title.textContent === item.title, 'Judul detail berbeda untuk ' + item.slug);
      fixtures.replaceChildren();
    }
  });
  await run('Climate Action responsif dan preferensi tema', async () => {
    const saved = localStorage.getItem('oxygen-theme');
    try {
      localStorage.setItem('oxygen-theme', 'light');
      for (const width of [1440, 768, 390, 320]) {
        const doc = await frame('hub.html?section=expertise&item=climate', {width});
        const photo = await waitFor(() => doc.querySelector('.expertise-summary img'));
        await waitFor(() => photo.complete && photo.naturalWidth);
        const height = doc.querySelector('.hub-hero').offsetHeight;
        check(height > 0 && height <= 190, 'Tinggi hero ' + width);
        check(photo.offsetWidth <= (width <= 720 ? 240 : 320), 'Ukuran foto ' + width);
        const impact = await frame('hub.html?section=impact', {width});
        check(impact.querySelector('.hub-hero').offsetHeight <= 180, 'Header laporan dampak ' + width);
        check(doc.documentElement.scrollWidth <= width && photo.naturalWidth === 1440, 'Layout atau gambar ' + width);
        check(doc.querySelectorAll('.focus-grid article').length === 3, 'Fokus keahlian');
        if (width === 1440) doc.querySelector('.theme-toggle').click();
        check(doc.documentElement.dataset.theme === 'dark', 'Tema gelap ' + width);
        fixtures.replaceChildren();
      }
    } finally {
      if (saved === null) localStorage.removeItem('oxygen-theme');
      else localStorage.setItem('oxygen-theme', saved);
    }
  });
  await run('sitemap, canonical dan robots', async () => {
    const sitemap = new DOMParser().parseFromString(await read('sitemap.xml'), 'application/xml');
    check(!sitemap.querySelector('parsererror'), 'Sitemap XML tidak valid');
    const seen = new Set();
    for (const loc of sitemap.getElementsByTagName('loc')) {
      const url = new URL(loc.textContent);
      check(url.origin === 'https://oxygengeneration.github.io' && !seen.has(url.href), 'URL sitemap tidak valid atau ganda');
      seen.add(url.href);
      const doc = await frame(url.pathname.slice(1) + url.search);
      const canonical = await waitFor(() => doc.querySelector('link[rel=canonical]'));
      check(canonical.href === url.href && !doc.querySelector('meta[name=robots]')?.content.includes('noindex'), 'Rute sitemap tidak layak diindeks ' + url.href);
      fixtures.replaceChildren();
    }
    check(seen.size > 3 && (await read('robots.txt')).includes('Sitemap: https://oxygengeneration.github.io/sitemap.xml'), 'Sitemap tidak ditemukan dari robots');
  });
  await run('render nominal tanpa exception JavaScript', async () => {
    const errors = '<script>window.renderErrors = []; console.error = (...args) => window.renderErrors.push(args.join(" ")); window.addEventListener("error", e => window.renderErrors.push(e.message)); window.addEventListener("unhandledrejection", e => window.renderErrors.push(String(e.reason)));<\/script>';
    const home = await frame('index.html', {html: index.replace('<head>', '<head>' + errors)});
    await waitFor(() => home.querySelector('#latest-content .feature-card'));
    check(home.defaultView.renderErrors.length === 0, home.defaultView.renderErrors.join(', '));
    const doc = await frame('hub.html', {html: hub.replace('<head>', '<head>' + errors)});
    await waitFor(() => doc.querySelector('.hub-card'));
    check(doc.defaultView.renderErrors.length === 0, doc.defaultView.renderErrors.join(', '));
  });
  await run('font lokal dan bobot tipografi V2.3', async () => {
    const doc = await frame('index.html');
    const regular = await doc.fonts.load('400 16px "Plus Jakarta Sans"');
    const display = await doc.fonts.load('700 32px "Plus Jakarta Sans"');
    check(regular.length === 1 && regular[0].status === 'loaded', 'Plus Jakarta Sans tidak dimuat');
    check(display.length === 1 && display[0].status === 'loaded', 'Plus Jakarta Sans tebal tidak dimuat');
    const style = selector => doc.defaultView.getComputedStyle(doc.querySelector(selector));
    check(style('h1').fontFamily.includes('Plus Jakarta Sans') && Number(style('h1').fontWeight) === 700, 'Font atau bobot heading keliru');
    check(style('body').fontFamily.includes('Plus Jakarta Sans') && Number(style('body').fontWeight) === 400, 'Font atau bobot body keliru');
    check(Number(style('.nav-link').fontWeight) === 600 && style('.nav-cta').fontFamily.includes('Plus Jakarta Sans'), 'Tipografi navigasi keliru');
  });
  await run('kontras tema, fokus keyboard dan sticky header', async () => {
    const doc = await frame('index.html');
    const view = doc.defaultView;
    const tokens = view.getComputedStyle(doc.documentElement);
    const rgb = name => tokens.getPropertyValue(name).trim().slice(1).match(/../g).map(value => parseInt(value, 16));
    const luminance = color => color.map(value => {
      const channel = value / 255;
      return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    const contrast = (first, second) => {
      const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
      return (values[0] + .05) / (values[1] + .05);
    };
    for (const theme of ['light', 'dark']) {
      doc.documentElement.dataset.theme = theme;
      const opacity = Number(tokens.getPropertyValue('--header-opacity'));
      for (const stop of ['--header-start', '--header-center', '--header-end']) {
        const darkest = rgb(stop).map(value => value * opacity);
        check(contrast(rgb('--text'), darkest) >= 4.5, 'Kontras teks header tidak cukup ' + stop);
        check(contrast(rgb('--forest'), darkest) >= 3, 'Kontras fokus header tidak cukup ' + stop);
      }
      check(contrast(theme === 'dark' ? rgb('--bg') : [255, 255, 255], rgb('--forest')) >= 4.5, 'Kontras CTA tidak cukup');
      check(contrast(theme === 'dark' ? [16,46,37] : rgb('--text'), rgb('--lime')) >= 4.5, 'Kontras tombol lime tidak cukup');
      check(contrast(rgb('--muted'), rgb('--bg')) >= 4.5, 'Kontras isi tidak cukup');
      for (const stop of ['--hero-start', '--hero-center', '--ocean']) {
        check(contrast([255, 255, 255], rgb(stop)) >= 4.5, 'Kontras awal header gelap tidak cukup ' + stop);
        check(contrast(rgb('--on-dark'), rgb(stop)) >= 4.5, 'Kontras isi hero tidak cukup ' + stop);
      }
      for (const stop of ['--header-scroll-start', '--header-scroll-center', '--header-scroll-end']) {
        const lightest = rgb(stop).map(value => value * opacity + 255 * (1 - opacity));
        check(contrast([255, 255, 255], lightest) >= 4.5, 'Kontras header setelah scroll tidak cukup ' + stop);
        check(contrast(rgb('--lime'), lightest) >= 3, 'Kontras fokus header gelap tidak cukup ' + stop);
      }
    }
    const opener = doc.querySelector('.dropdown-button');
    opener.focus();
    key(doc, opener, 'ArrowDown');
    key(doc, doc.activeElement, 'Escape');
    check(doc.activeElement === opener && view.getComputedStyle(opener).outlineStyle === 'solid', 'Fokus dropdown tidak tampak');
    const navbar = doc.getElementById('navbar');
    view.scrollTo({top: 300, behavior: 'instant'});
    check(view.scrollY > 0 && Math.abs(navbar.getBoundingClientRect().top) < 1, 'Header beranda tidak sticky');
    const hub = await frame('hub.html?section=services', {width: 390});
    await waitFor(() => hub.querySelector('.hub-card'));
    hub.defaultView.scrollTo({top: 300, behavior: 'instant'});
    check(hub.defaultView.scrollY > 0 && Math.abs(hub.querySelector('.hub-nav').getBoundingClientRect().top) < 1, 'Header hub ponsel tidak sticky');
  });
  for (const width of [1440, 390]) {
    await run('dua kondisi header tanpa pergeseran layout pada ' + width + ' px', async () => {
      for (const path of ['index.html', 'hub.html?section=services']) {
        const doc = await frame(path, {width});
        const view = doc.defaultView;
        if (path.startsWith('hub')) await waitFor(() => doc.querySelector('.hub-card'));
        const header = doc.querySelector('[data-site-header]');
        const hero = doc.querySelector('.hero-section, .hub-hero');
        if (!view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          check(view.getComputedStyle(header).transitionDuration.split(',').every(value => value.trim() === '0.3s'),
            'Durasi transisi header bukan 300 ms');
        }
        const instant = doc.createElement('style');
        instant.textContent = '[data-site-header], [data-site-header]::before { transition: none !important; }';
        doc.head.append(instant);
        const initialHeroPosition = hero.getBoundingClientRect().top;
        const initialHeight = header.getBoundingClientRect().height;
        check(header.classList.contains('header-ready') && !header.classList.contains('scrolled'), 'State awal keliru');
        check(view.getComputedStyle(header, '::before').opacity === '0', 'Lapisan header awal terlihat di ' + path);
        const scroll = top => {
          view.scrollTo({top, behavior: 'instant'});
          view.dispatchEvent(new view.Event('scroll'));
        };
        scroll(49);
        check(view.scrollY === 49 && !header.classList.contains('scrolled'), 'State aktif terlalu awal');
        scroll(55);
        check(view.scrollY === 55 && header.classList.contains('scrolled'), 'State scroll belum aktif di ' + path);
        const style = view.getComputedStyle(header);
        check(style.backdropFilter === 'blur(14px)', 'Blur header tidak aktif');
        check(Math.abs(header.getBoundingClientRect().height - initialHeight) < 1 &&
          Math.abs(header.getBoundingClientRect().top) < 1 &&
          Math.abs(hero.getBoundingClientRect().top + view.scrollY - initialHeroPosition) < 1, 'Posisi layout berubah');
        scroll(0);
        check(!header.classList.contains('scrolled'), 'State awal tidak kembali di ' + path);
      }
    });
  }
  await run('header halaman tanpa hero mengikuti tema', async () => {
    for (const path of ['about.html', 'privacy.html']) {
      const doc = await frame(path, {width: 390});
      const header = doc.querySelector('[data-site-header]');
      const view = doc.defaultView;
      const dark = doc.documentElement.dataset.theme === 'dark';
      check(view.getComputedStyle(header, '::before').opacity === '1' &&
        view.getComputedStyle(header).color === (dark ? 'rgb(237, 249, 241)' : 'rgb(20, 46, 37)'),
        path + ' warna header ' + view.getComputedStyle(header).color + ', tema ' + doc.documentElement.dataset.theme);
    }
  });
  await run('Action Finder, tautan layanan, dan isi unduhan', async () => {
    const doc = await frame('hub.html?section=assessment');
    const form = doc.querySelector('#content form');
    form.querySelector('[name=goal]').selectedIndex = 3;
    form.requestSubmit();
    check(form.textContent.includes('OxyGen Lab'), 'Rekomendasi riset tidak muncul');
    check(form.querySelector('a').href.endsWith('item=research'), 'Tujuan detail rekomendasi keliru');
    let blob;
    let filename;
    doc.defaultView.URL.createObjectURL = content => { blob = content; return 'blob:pengujian'; };
    doc.defaultView.HTMLAnchorElement.prototype.click = function () { filename = this.download; };
    form.querySelector('button.secondary').click();
    check(filename === 'oxygen-rekomendasi.txt' && (await blob.text()).includes('OxyGen Lab'), 'Isi atau nama unduhan berbeda');
  });
  await run('Repositori riset, filter dan persetujuan privasi', async () => {
    const doc=await frame('hub.html?section=publications');
    const type=await waitFor(()=>doc.querySelector('.research-filters select'));
    check(doc.querySelectorAll('.research-filters select').length===4,'Filter publikasi');
    type.value='Policy brief';
    type.dispatchEvent(new Event('change'));
    check(!doc.querySelector('.hub-card') && doc.querySelector('.hub-grid .notice'),'Hasil kosong');
    type.value='Template';
    type.dispatchEvent(new Event('change'));
    check(doc.querySelector('.hub-card a').href.includes('checklist'),'Template');
    doc.querySelector('.research-filters button').click();
    check(!type.value&&doc.activeElement.type==='search','Reset dan fokus filter');
    const detail=await frame('hub.html?section=publications&item=checklist');
    const schema=await waitFor(()=>detail.querySelector('script[type="application/ld+json"]'));
    check(JSON.parse(schema.textContent).mainEntity.encoding.contentUrl.endsWith('/resources/checklist-aksi.txt'),'Metadata dokumen');
    for(const section of ['partnership','contact']){
      const form=(await frame('hub.html?section='+section,{width:360})).querySelector('#content form');
      check(!form.checkValidity(),'Form kosong');
      for(const key of ['name','message'])form.elements[key].value='Simulasi';
      form.elements.email.value='uji@example.invalid';
      check(!form.checkValidity(),'Privasi wajib');
      form.elements.privacy.checked=true;
      check(form.checkValidity() && form.ownerDocument.documentElement.scrollWidth<=360,'Validasi kontak');
      form.querySelector('button[type="button"]').click();
      const preview=form.querySelector('textarea[readonly]');
      check(!preview.hidden&&preview.value.includes('uji@example.invalid'),'Tinjau draf');
      form.elements.privacy.click();
      check(preview.hidden&&!preview.value,'Hapus pratinjau saat persetujuan dicabut');
    }
  });
  await run('kontak email konsultasi dan topik', async () => {
    const doc = await frame('hub.html?section=contact&topic=Kemitraan');
    const link = doc.querySelector('#content a');
    check(link.href.startsWith('mailto:') && link.href.includes('subject=Kemitraan'), 'Draf konsultasi tidak siap');
  });

  async function catalogFixture(path, source, section, expression, probe) {
    const injected = '<script>const OriginalParams = window.URLSearchParams;' +
      'window.URLSearchParams = class extends OriginalParams {constructor(value) {super(value || ' +
      JSON.stringify('?section=' + section) + ');}};' +
      'window.fetch = async () => {' + expression + '};<\/script>';
    const doc = await frame(path, {html: source.replace('</head>', injected + '</head>')});
    await waitFor(() => probe(doc));
    return doc;
  }

  for (const [name, response, message] of [
    ['JSON kosong', 'return new Response("[]");', 'Belum ada lowongan'],
    ['badan kosong', 'return new Response("");', 'tidak dapat dibaca'],
    ['JSON rusak', 'return new Response("[");', 'tidak dapat dibaca'],
    ['bukan array', 'return new Response("{}");', 'Format katalog tidak valid'],
    ['item tidak valid', 'return new Response("[null]");', 'Format katalog tidak valid'],
    ['HTTP gagal', 'return new Response("", {status: 503});', 'Server gagal'],
    ['koneksi gagal', 'throw new Error("Offline");', 'tidak dapat diakses']
  ]) {
    await run('katalog ' + name + ' dan kontak relawan', async () => {
      const doc = await catalogFixture('hub.html', hub, 'careers', response, doc =>
        doc.getElementById('content')?.textContent.includes(message));
      check(doc.querySelector('#content a[href^="mailto:"]'), 'Kontak relawan hilang');
    });
  }
  await run('beranda saat katalog gagal dan katalog kosong', async () => {
    await catalogFixture('index.html', index, '', 'throw Error("Offline");', doc =>
      doc.getElementById('latest-content')?.textContent.includes('tidak dapat diakses'));
    await catalogFixture('index.html', index, '', 'return new Response("[]");', doc =>
      doc.getElementById('latest-content')?.textContent.includes('Belum ada'));
  });
  await run('kontak konsultasi tanpa akses katalog', async () => {
    await catalogFixture('hub.html', hub, 'contact', 'throw Error("Offline");', doc =>
      doc.querySelector('#content a[href^="mailto:"]'));
  });
  await run('beranda dan kontak dengan JavaScript dinonaktifkan', async () => {
    const doc = await frame('index.html', {scripts: false, width: 390});
    const style = doc.defaultView.getComputedStyle(doc.querySelector('#about .reveal'));
    check(style.opacity === '1' && doc.querySelector('.navigation-fallback').getClientRects().length, 'Konten atau navigasi tersembunyi');
    check(doc.getElementById('gallery-toggle').hidden, 'Kontrol galeri tanpa skrip tampil');
    const fallback = await frame('hub.html?section=contact', {scripts: false});
    check(fallback.querySelector('#content a[href^="mailto:"]'), 'Fallback kontak hilang');
  });
  await run('beranda saat berkas skrip utama gagal dimuat', async () => {
    const doc = await frame('index.html', {html: index.replace('src="script.js"', 'src="skrip-tidak-tersedia.js"')});
    check(!doc.documentElement.classList.contains('navigation-ready'), 'Skrip utama tak sengaja berjalan');
    check(doc.querySelector('.navigation-fallback').getClientRects().length, 'Fallback navigasi hilang');
    check(doc.querySelector('.quick-menu-link').hash==='#quick-menu'&&doc.getElementById('quick-menu').matches('.navigation-fallback'), 'Menu cadangan tidak terhubung');
    check(doc.defaultView.getComputedStyle(doc.querySelector('#about .reveal')).opacity === '1', 'Konten beranda tersembunyi');
  });
  await run('dropdown, Escape dan galeri desktop', async () => {
    const doc = await frame('index.html');
    check(doc.documentElement.scrollWidth <= 1280, 'Beranda desktop melampaui viewport');
    const opener = doc.querySelector('.dropdown-button');
    opener.click();
    check(opener.getAttribute('aria-expanded') === 'true', 'Klik dropdown tidak membuka menu');
    opener.focus();
    key(doc, opener, 'ArrowDown');
    check(doc.activeElement.classList.contains('mega-item'), 'Fokus tidak pindah ke item');
    key(doc, doc.activeElement, 'Escape');
    check(doc.activeElement === opener && opener.getAttribute('aria-expanded') === 'false', 'Escape tidak mengembalikan fokus');
    const gallery = doc.getElementById('activity-gallery');
    const control = doc.getElementById('gallery-toggle');
    const reduced = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const expected = new URLSearchParams(location.search).get('mode');
    if (expected) check(reduced === (expected === 'reduced-motion'), 'Preferensi browser tidak sesuai mode uji');
    if (reduced) {
      check(control.hidden && !gallery.classList.contains('is-animated'), 'Galeri mengabaikan reduced motion');
    } else {
      check(!control.hidden && gallery.classList.contains('is-animated'), 'Galeri desktop tidak aktif');
      control.click();
      check(gallery.classList.contains('is-paused'), 'Jeda tidak aktif');
      control.click();
      check(!gallery.classList.contains('is-paused'), 'Galeri tidak melanjutkan animasi');
    }
  });
  for (const width of [820, 390]) {
    await run('navigasi dan lebar layout ' + width + ' px', async () => {
      const doc = await frame('index.html', {width});
      check(doc.documentElement.scrollWidth <= width, 'Beranda melampaui viewport');
      const button = doc.getElementById('menuButton');
      button.click();
      check(doc.activeElement.id === 'closeDrawer', 'Fokus drawer tidak masuk');
      key(doc, doc.activeElement, 'Escape');
      check(doc.activeElement === button && button.getAttribute('aria-expanded') === 'false', 'Drawer tidak memulihkan fokus');
      const hubDoc = await frame('hub.html?section=search', {width});
      await waitFor(() => hubDoc.querySelector('.hub-card'));
      check(hubDoc.documentElement.scrollWidth <= width, 'Katalog melampaui viewport');
    });
  }
  for (const width of [360, 390, 768, 1024, 1366, 1440, 1920]) {
    await run('lebar halaman pada ' + width + ' px', async () => {
      for (const path of ['index.html', 'hub.html?section=programs', 'about.html']) {
        const doc = await frame(path, {width});
        if (path.startsWith('hub')) await waitFor(() => doc.querySelector('.hub-card'));
        for (const theme of ['light', 'dark']) {
          doc.documentElement.dataset.theme = theme;
          check(doc.documentElement.scrollWidth <= width, path + ' melampaui viewport ' + theme);
        }
      }
    });
  }
  const releases=JSON.parse(await read('data/articles.json'));
  if (releases.length>=3 || (!releases.length && (await fetch('../preview-activities/articles.json')).ok)) {
    await run('Artikel sebelum Keahlian dan halaman dokumentasi',async()=>{
      const doc=await frame('index.html');
      const section=doc.querySelector('#latest-articles');
      await waitFor(()=>section.querySelectorAll('.feature-card').length===3).catch(()=>{throw Error('Kartu '+section.innerText)});
      check(section.nextElementSibling.id==='expertise','Urutan artikel');
      for(const width of [390,1440]){
        const page=await frame('index.html',{width});
        await waitFor(()=>page.querySelectorAll('#latest-articles img').length===3);
        const typography = heading => {
          const css = page.defaultView.getComputedStyle(heading);
          return [css.fontFamily,css.fontSize,css.fontWeight,css.lineHeight,css.letterSpacing].join('|');
        };
        const photoHeading=page.querySelector('.activity-head h2').getBoundingClientRect();
        const photoIntro=page.querySelector('.activity-head p').getBoundingClientRect();
        check(Math.abs(photoHeading.left-photoIntro.left)<1 && photoIntro.top-photoHeading.bottom<=10,'Jarak dokumentasi '+width);
        const reference = typography(page.querySelector('#latest-articles h2'));
        check(!/foto ilustrasi/i.test(page.body.innerText),'Label foto beranda');
        const counts=[...page.querySelectorAll('#impact strong')].map(n=>n.textContent);
        check(counts[0]==='300+'&&counts[1]==='20+'&&Number(counts[2])===catalog.filter(r=>r.kind==='programs').length&&(!releases.length||Number(counts[3])===releases.length),'Ringkasan dampak '+counts);
        for(const id of ['expertise','services','program','activity','impact','insights','latest','action-finder','contact']){
          check(typography(page.querySelector('#'+id+' h2'))===reference,'Tipografi judul '+id+' '+width);
        }
        check(typography(page.querySelector('#about h2'))!==reference,'Judul Tentang berubah '+width);
        const boxes=Array.from(page.querySelectorAll('#latest-articles img'),img=>img.getBoundingClientRect());
        check(boxes.every(b=>b.width>0 && Math.abs(b.height-b.width*3/4)<1),'Foto artikel 4:3 '+width);
        check(boxes.every(b=>width===390 ? b.left===boxes[0].left : b.top===boxes[0].top),'Kolom artikel '+width);
      }
      for(const card of section.querySelectorAll('.feature-card')){
        check(card.querySelectorAll('img').length===1 && card.querySelector('h3') && card.querySelector('.text-link') && !card.target,'Kartu artikel');
      }
      const entries=releases.length ? releases : JSON.parse(await read('preview-activities/articles.json'));
      check(entries.filter(a=>a.slug!=='alat-pirolisis').slice(0,3).every((a,i)=>section.querySelectorAll('.feature-card')[i].getAttribute('href')===a.path),'Urutan tautan');
      for(const entry of entries.filter(a=>['alat-pirolisis','catatan-laboratorium','iklim-dan-warga','pengolahan-sampah','perencanaan-lca'].includes(a.slug))){
        const detail=await frame(entry.path,{width:390});
        check(detail.querySelector('h1').textContent===entry.title && detail.documentElement.scrollWidth<=390,'Detail '+entry.slug);
        const photos=[...detail.querySelectorAll('.cover img, .story-gallery img')];
        check(photos.length>=2 && photos.every(img=>img.alt && img.srcset),'Foto '+entry.slug);
        for(const img of photos) {
          for(const candidate of img.srcset.split(',')) {
            const [path,size]=candidate.trim().split(' ');
            const response=await fetch(new URL(path,detail.baseURI));
            const bytes=new DataView(await response.arrayBuffer());
            const width=bytes.getUint32(12)===0x56503858
              ? 1+bytes.getUint16(24,true)+65536*bytes.getUint8(26)
              : bytes.getUint16(26,true)&0x3fff;
            check(response.ok && bytes.getUint32(8)===0x57454250 && width===parseInt(size,10),'Varian '+path);
          }
        }
      }
    });
  }
  await run('Insights publik dan RSS hanya memuat artikel terbit', async () => {
    const entries = JSON.parse(await read('data/articles.json'));
    const rss = new DOMParser().parseFromString(await read('feed.xml'),'application/xml');
    const doc = await frame('insights.html');
    check(!rss.querySelector('parsererror') && rss.querySelectorAll('item').length === entries.length, 'RSS');
    check(entries.every(x => x.status === 'published') && !doc.querySelector('.demo-label'), 'Status terbit');
    check(doc.querySelector('h1').textContent === 'OxyGen Insights', 'Judul arsip');
    check(![await read('feed.xml'),await read('sitemap.xml'),await read('data/articles.json')].join('').includes('preview-insights/'), 'Pratinjau bocor');
  });
  if (new URLSearchParams(location.search).has('insights')) {
    await run('Navigasi penuh artikel, tautan langsung dan kembali ke arsip', async () => {
      const archive='preview-insights/index.html';
      const doc=await frame(archive);
      const iframe=doc.defaultView.frameElement;
      const follow=async node=>{
        const destination=node.closest('a').href;
        node.click();
        return waitFor(()=>{
          const next=iframe.contentDocument;
          return next?.URL===destination && next.readyState==='complete' && next;
        });
      };
      let current=doc;
      for(const selector of ['img','h3','.read-more']) {
        const target=current.querySelector('#choice '+selector);
        const title=current.querySelector('#choice h3').textContent;
        const story=await follow(target);
        check(story.querySelector('h1').textContent===title,'Judul tujuan '+selector);
        check(story.querySelector('.cover img').naturalWidth>0,'Sampul tidak dimuat');
        current=await follow(story.querySelector('.crumb a:nth-child(2)'));
      }
      const direct=await frame('preview-insights/membaca-aliran-air.html',{scripts:false});
      check(direct.querySelector('.prose h2') && direct.querySelector('.related a'),'Artikel statis tanpa JavaScript');
    });
    await run('Integrasi artikel terbit di beranda, program, pencarian dan Oxy AI', async () => {
      const entry = {title:'TEST sungai',slug:'uji-artikel',path:'insights/uji-artikel.html',
        status:'published',category:'Environmental Guides',tags:['ujiunik'],program:'lab',
        datePublished:'2025-01-01',excerpt:'TEST',coverImage:'assets/services/water-river.webp',imageAlt:'Sungai'};
      const sample = [entry,{...entry,slug:'privat',status:'draft',path:'insights/privat.html'}];
      const inject = '<script>const nativeFetch=window.fetch.bind(window);window.fetch=(url,options)=>String(url).endsWith("data/articles.json")?Promise.resolve(Response.json('+
        JSON.stringify(sample)+')):nativeFetch(url,options);<\/script>';
      const source = (html,search='') => html.replace('</head>',inject+
        '<script>const NativeParams=URLSearchParams;window.URLSearchParams=class extends NativeParams{constructor(v){super(v||'+JSON.stringify(search)+')}};<\/script></head>');
      const home=await frame('index.html',{html:source(index)});
      await waitFor(()=>home.querySelector('#latest-articles a.feature-card'));
      check(home.querySelectorAll('#latest-articles a.feature-card').length===1,'Draft di beranda');
      for (const selector of ['img','h3','.text-link']) {
        const a=home.querySelector('#latest-articles .feature-card '+selector).closest('a');
        check(a.getAttribute('href')===entry.path && !a.target,'Tautan beranda '+selector);
      }
      const program=await frame('hub.html',{html:source(hub,'?section=programs&item=lab')});
      await waitFor(()=>program.querySelector('.hub-related a[href="insights/uji-artikel.html"]'));
      const search=await frame('hub.html',{html:source(hub,'?section=search&q=ujiunik')});
      await waitFor(()=>search.querySelector('.hub-card'));
      check(search.querySelectorAll('.hub-card').length===1,'Draft di pencarian');
      check(search.querySelector('.article-result h3').closest('a').getAttribute('href')===entry.path,'Tujuan pencarian');
      const knowledge=await import('../oxy-knowledge.js');
      check(knowledge.searchKnowledge('sungai',[{...entry,summary:entry.excerpt,kind:'news',articlePath:entry.path}])[0].href===entry.path,'Sumber artikel AI');
    });
    await run('Insights demo, filter, pencarian dan pagination', async () => {
      const doc = await frame('preview-insights/index.html');
      const form = doc.querySelector('.facets');
      const change = (name,value) => {
        const input = form.elements.namedItem(name);
        input.value = value;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      };
      const grid = doc.querySelector('#results');
      check(!form.hidden && grid.children.length===6, 'Isi halaman pertama');
      doc.querySelector('.pages button:last-child').click();
      check(grid.children.length===1, 'Halaman kedua');
      change('category','Environmental Guides');
      change('tag','Air');
      change('program','lab');
      change('year','2026');
      change('q','hujan');
      check(grid.children.length===1 && grid.querySelector('a').href.endsWith('/membaca-aliran-air.html'), 'Filter gabungan');
      change('q','zzzzzz');
      check(!grid.children.length && form.querySelector('output').textContent.includes('Tidak ada'), 'Hasil kosong');
      form.reset();
      await waitFor(()=>grid.children.length===6);
      change('order','old');
      check(grid.firstElementChild.dataset.year==='2025','Urutan tahun');
      change('order','az');
      check(grid.firstElementChild.querySelector('h3').textContent.startsWith('Apa'),'Urutan judul');
    });
    for (const width of [320,390,820,1440]) {
      await run('Layout Insights dan artikel '+width, async () => {
        const doc = await frame('preview-insights/index.html',{width});
        const view = doc.defaultView;
        await doc.fonts.ready;
        check(view.getComputedStyle(doc.querySelector('#results')).gridTemplateColumns.split(' ').length === (width<700?1:width<1051?2:3),'Kolom arsip');
        check(doc.documentElement.scrollWidth<=width,'Lebar arsip');
        const hero = doc.querySelector('.journal-hero').offsetHeight;
        check(hero>=200 && hero<=280,'Tinggi hero arsip '+hero);
        const story = await frame('preview-insights/membaca-aliran-air.html',{width});
        await story.fonts.ready;
        check(story.documentElement.scrollWidth<=width && story.querySelector('.reading').offsetWidth<=800,'Lebar baca');
        check(story.querySelector('table th') && story.querySelector('.science') && story.querySelector('.related a'),'Komponen artikel');
        for (const a of story.querySelectorAll('details a')) check(story.getElementById(a.hash.slice(1)), 'Target daftar isi');
        const button = story.querySelector('#bookmark');
        button.focus();
        check(story.activeElement===button,'Fokus simpan');
        const before = button.getAttribute('aria-pressed');
        button.click();
        check(button.getAttribute('aria-pressed')!==before,'Simpan');
        button.click();
        const copy = story.querySelector('#copy');
        let citation;
        Object.defineProperty(story.defaultView.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{citation=text;}}});
        copy.click();
        check(citation.includes('Ke mana air hujan'), 'Sitasi');
        const url=story.URL;
        story.querySelector('#copy-link').click();
        check(citation===url,'Tautan langsung');
        let shared;
        Object.defineProperty(story.defaultView.navigator,'share',{configurable:true,value:async payload=>{shared=payload;}});
        story.querySelector('#share').click();
        check(shared?.url===url && shared.title===story.title,'Berbagi artikel');
        delete story.defaultView.navigator.share;
        story.defaultView.scrollTo({top:story.body.scrollHeight,behavior:'instant'});
        story.defaultView.dispatchEvent(new Event('scroll'));
        check(story.querySelector('progress').value===100,'Kemajuan baca');
        for (const theme of ['light','dark']) {
          story.documentElement.dataset.theme=theme;
          const style=story.defaultView.getComputedStyle(story.body);
          const luminance = rgb => rgb.match(/\d+/g).slice(0,3).reduce((sum,n,i)=>{
            const x=Number(n)/255;
            return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
          },0);
          const bg=luminance(style.backgroundColor);
          for (const selector of ['.byline','.prose p','.kicker']) {
            const fg=luminance(story.defaultView.getComputedStyle(story.querySelector(selector)).color);
            check((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)>=4.5,'Kontras '+selector+' '+theme);
          }
        }
      });
    }
  }
  await run('posisi ikon pencarian dan kontrol navigasi ponsel', async () => {
    for (const width of [320, 360, 390, 430]) {
      const doc = await frame('index.html', {width});
      const rect = selector => doc.querySelector(selector).getBoundingClientRect();
      const search = rect('.nav-search');
      const icon = rect('.nav-search svg');
      check(search.width === 44 && search.height === 44 &&
        Math.abs(icon.left + icon.width / 2 - search.left - 22) < 1 &&
        Math.abs(icon.top + icon.height / 2 - search.top - 22) < 1, 'Ikon pencarian ' + width);
      let edge = rect('.nav-inner .brand').right;
      for (const selector of ['.nav-actions .theme-toggle', '.nav-search', '#menuButton']) {
        const box = rect(selector);
        check(box.left >= edge && box.right <= width && box.top === search.top, selector + ' ' + width);
        edge = box.right;
      }
    }
  });
  await run('batas elemen hero dan menu pada viewport ponsel', async () => {
    const doc = await frame('index.html', {width: 390});
    const viewport = doc.documentElement.clientWidth;
    for (const selector of ['.nav-inner', '#menuButton', '.hero-copy', '.hero-actions', '.hero-visual']) {
      const bounds = doc.querySelector(selector).getBoundingClientRect();
      check(bounds.width > 0 && bounds.left >= 0 && bounds.right <= viewport + 1, selector + ' berada di luar area tampilan');
    }
  });
}

verify().catch(error => {
  failures++;
  lines.push('GAGAL inisialisasi — ' + error.message);
}).finally(() => {
  output.textContent = lines.join('\n') + '\nTotal gagal: ' + failures;
  output.dataset.status = failures ? 'failed' : 'passed';
});
