(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const key = slug => (one('.demo-label')?'oxygen:demo:':'oxygen:bookmark:') + slug;
  function saved(slug) {
    try { return localStorage.getItem(key(slug)) === '1'; }
    catch { return false; }
  }
  const form = one('.facets');
  if (form) {
    const grid = one('#results');
    const cards = Array.from(grid.children);
    const pages = one('.pages');
    const lead = one('#choice');
    const controls = [...form.querySelectorAll('input, select')];
    const params = new URLSearchParams(location.search);
    const size = 6;
    let page = Number(params.get('page')) || 1;
    for (const field of controls) {
      if (field.type === 'checkbox') field.checked = params.get(field.name) === '1';
      else if (params.has(field.name)) {
        field.value = params.get(field.name);
        if (field.selectedIndex === -1) field.selectedIndex = 0;
      }
    }
    form.hidden = !cards.length;
    const featured = lead?.querySelector('[data-slug]').dataset.slug;
    function render() {
      const f = Object.fromEntries(new FormData(form));
      const q = f.q.trim().toLocaleLowerCase('id');
      const filtered = f.q || f.category || f.tag || f.program || f.year || f.saved || f.order!=='new';
      const matches = cards.filter(card => {
        const d = card.dataset;
        if (!filtered && d.slug===featured) return false;
        return (!f.category || d.category === f.category) && (!f.program || d.program === f.program)
          && (!f.tag || JSON.parse(d.tags).includes(f.tag)) && (!f.year || d.year === f.year)
          && (!f.saved || saved(d.slug))
          && [card.textContent,d.tags,d.author,d.program].join(' ').toLocaleLowerCase('id').includes(q);
      });
      matches.sort((a,b) => f.order === 'az'
        ? a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent,'id')
        : (f.order==='old'?1:-1)*a.dataset.date.localeCompare(b.dataset.date));
      const total = Math.ceil(matches.length/size);
      page = Number.isInteger(page) && page>0 && page<=total ? page : 1;
      const query = new URLSearchParams();
      for (const [name,value] of Object.entries(f)) if (value && !(name==='order' && value==='new')) query.set(name,value);
      if (page>1) query.set('page',page);
      if (lead) lead.hidden = !!filtered || page>1;
      history.replaceState(null,'',location.pathname+(query.size?'?'+query:''));
      grid.replaceChildren(...matches.slice((page-1)*size,page*size));
      form.querySelector('output').textContent = !filtered ? cards.length+' artikel' :
        matches.length ? matches.length+' artikel' : 'Tidak ada hasil. Coba ubah filter.';
      pages.replaceChildren();
      for (let i=1;total>1 && i<=total;i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.setAttribute('aria-label','Halaman '+i);
        if (page===i) button.setAttribute('aria-current','page');
        button.onclick = () => { page=i; render(); one('#archive-title').focus(); };
        pages.append(button);
      }
    }
    function resetPage() { page=1; render(); }
    form.addEventListener('input',resetPage);
    form.addEventListener('submit',event=>{event.preventDefault(); resetPage();});
    form.addEventListener('reset',()=>setTimeout(resetPage));
    window.addEventListener('pageshow',render);
    render();
    if (!cards.length && ['localhost','127.0.0.1'].includes(location.hostname)) {
      fetch('preview-insights/index.html',{method:'HEAD'}).then(response=>{
        if (!response.ok) return;
        const link=document.createElement('a');
        link.className='text-link';
        link.href='preview-insights/index.html';
        link.textContent='Lihat pratinjau demo lokal →';
        form.before(link);
      }).catch(()=>{});
    }
  }
  const article = one('.reading');
  if (!article) return;
  const bar = one('progress');
  const sections = Array.from(article.querySelectorAll('details a[href^="#bagian-"]'),
    link => ({link, heading:document.getElementById(link.hash.slice(1))}));
  let current;
  function update() {
    const rect = article.getBoundingClientRect();
    bar.value = rect.bottom<=innerHeight ? 100 : Math.max(0,-rect.top/Math.max(1,rect.height-innerHeight)*100);
    const threshold = Math.max(bar.getBoundingClientRect().bottom, innerHeight * .3);
    let active;
    for (const {link,heading} of sections) {
      if (!heading || heading.getBoundingClientRect().top > threshold) break;
      active = link;
    }
    if (current !== active) {
      current?.removeAttribute('aria-current');
      active?.setAttribute('aria-current','location');
      current = active;
    }
  }
  article.querySelector('details')?.addEventListener('toggle',update);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  window.addEventListener('load',update);
  update();
  one('.tools').hidden = false;
  const slug = article.dataset.slug;
  const output = one('.tools output');
  const bookmark = one('#bookmark');
  function sync() {
    bookmark.setAttribute('aria-pressed',String(saved(slug)));
    bookmark.textContent = saved(slug)?'Tersimpan':'Simpan';
  }
  sync();
  bookmark.onclick = () => {
    try {
      if (saved(slug)) localStorage.removeItem(key(slug));
      else localStorage.setItem(key(slug),'1');
      sync();
      output.textContent = saved(slug)?'Disimpan di browser ini.':'Dihapus dari simpanan.';
    } catch { output.textContent = 'Penyimpanan lokal tidak tersedia.'; }
  };
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); output.textContent='Berhasil disalin.'; return true; }
    catch { output.textContent='Salin secara manual — '+text; }
  }
  one('#copy').onclick=()=>copy(one('#citation').textContent);
  const url=one('link[rel=canonical]')?.href || new URL(location.pathname,location.origin).href;
  one('#copy-link').onclick=()=>copy(url);
  one('#share').onclick=async()=>{
    try {
      if (navigator.share) await navigator.share({title:document.title,url});
      else if (!await copy(url)) return;
    } catch(error) {
      if (error.name==='AbortError' || !await copy(url)) return;
    }
    document.dispatchEvent(new Event('oxygen:article_share'));
  };
})();
