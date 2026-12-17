'use strict';
const sections={services:['Layanan','Solusi edukasi, riset, aksi, dan komunikasi lingkungan.'],expertise:['Keahlian','Bidang fokus OxyGen.'],programs:['Program','Ekosistem program dan aksi.'],projects:['Portofolio','Dokumentasi kegiatan dari arsip OxyGen.'],news:['OxyGen Insights','Panduan dan artikel edukasi lingkungan.'],events:['Agenda','Informasi kegiatan, pelatihan, dan webinar.'],publications:['Publikasi','Materi belajar, template dan laporan.'],team:['Tim OxyGen','Direktori anggota dan tenaga ahli.'],careers:['Relawan & karier','Kesempatan berkontribusi untuk lingkungan.'],impact:['Laporan dampak','Kerangka pengukuran berbasis bukti.'],assessment:['OxyGen Action Finder','Temukan rekomendasi program berdasarkan kebutuhan Anda.'],search:['Pencarian','Telusuri semua konten OxyGen.'],partnership:['Kemitraan','Rancang kolaborasi edukasi, riset, atau aksi lingkungan bersama OxyGen.'],contact:['Konsultasi','Diskusikan kebutuhan program Anda.']};
const params=new URLSearchParams(location.search), section=Object.hasOwn(sections,params.get('section'))?params.get('section'):'services', slug=params.get('item');
const root=document.getElementById('content');
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function link(text,href,cls){const a=el('a',text,cls);a.href=href;return a}
function safeUrl(v){try{const u=new URL(v,document.baseURI);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
function detailUrl(i){return i.articlePath || 'hub.html?section='+encodeURIComponent(i.kind)+'&item='+encodeURIComponent(i.slug)}
function notice(text){return el('p',text,'notice')}

function catalogImage(item, isDetail = false) {
  const source = item.image && safeUrl(item.image);
  if (!source) return null;

  const figure = el('figure');
  const image = el('img');
  if(item.kind==='programs' && /-1200w\.webp$/.test(source)){
    image.srcset=source.replace('-1200w.webp','-640w.webp')+' 640w, '+source+' 1200w';
    image.sizes=isDetail?'(max-width: 760px) 94vw, 780px':'(max-width: 530px) 94vw, (max-width: 850px) 46vw, 380px';
  }
  image.src = source;
  image.alt = isDetail ? item.imageAlt || 'Foto terkait ' + item.title : '';
  if (item.imageWidth) {
    image.width = item.imageWidth;
    image.height = item.imageHeight;
  }
  image.loading = isDetail && item.kind === 'expertise' ? 'eager' : 'lazy';
  image.decoding = 'async';
  figure.append(image);
  return figure;
}

function publicationInfo(item) {
  return [item.topic,item.year,item.program,item.author].filter(Boolean).join(' · ');
}

function card(item) {
  const article = el('article', null, 'hub-card');
  const image = catalogImage(item);
  if (image) article.append(image);

  const body = el('div', null, 'hub-card-body');
  body.append(
    el('span', item.category || sections[item.kind][0], 'chip'),
    el('h3', item.title),
    el('p', item.summary || '')
  );
  if (item.kind==='publications') body.append(el('p',publicationInfo(item),'small'));
  if (item.status) body.append(el('p', item.status, 'small'));
  if (item.date) body.append(el('p', item.date, 'small'));
  const detail = item.articlePath ? el('span','Baca selengkapnya →','text-link') : link('Lihat detail →', detailUrl(item), 'text-link');
  if (!item.articlePath) detail.setAttribute('aria-label', 'Lihat detail ' + item.title);
  body.append(detail);
  article.append(body);
  if (item.articlePath) {
    const target=link('',item.articlePath,'article-result');
    target.append(...article.childNodes);
    article.append(target);
  }
  return article;
}

function renderList(items) {
  const heading = el('h2', section === 'search' ? 'Hasil pencarian' : 'Jelajahi konten', 'hub-results-heading');
  const filters = el('div', null, 'filters');
  const query = el('input');
  const category = el('select');
  const count = el('p', null, 'small');
  const grid = el('div', null, 'hub-grid');
  query.type = 'search';
  query.value = section === 'search' ? (params.get('q') || '').slice(0, 120) : '';
  query.maxLength = 120;
  query.placeholder = 'Cari judul atau topik…';
  query.setAttribute('aria-label', 'Cari konten');
  category.setAttribute('aria-label', 'Filter kategori');
  count.setAttribute('role', 'status');
  category.append(new Option('Semua kategori', ''));
  for (const label of [...new Set(items.map(item => item.category).filter(Boolean))].sort()) {
    category.append(new Option(label, label));
  }
  filters.append(query, category);
  const extra = new Map();
  if (section === 'publications') {
    heading.textContent = 'Repositori riset dan publikasi';
    filters.classList.add('research-filters');
    category.options[0].textContent = 'Semua jenis';
    category.setAttribute('aria-label','Jenis publikasi');
    for (const type of ['Laporan','Modul','Artikel ilmiah','Panduan','Policy brief']) {
      if (!Array.from(category.options).some(o=>o.value===type)) category.add(new Option(type,type));
    }
    for (const [key,label] of Object.entries({topic:'topik',year:'tahun',program:'program'})) {
      const select=el('select');
      select.setAttribute('aria-label','Filter '+label);
      select.add(new Option('Semua '+label,''));
      const values=new Set(items.map(i=>i[key]).filter(Boolean));
      for(const value of [...values].sort()) select.add(new Option(value,value));
      select.onchange=update;
      extra.set(key,select);
      filters.append(select);
    }
    if(!items.some(i=>i.category!=='Template')) root.append(notice('Belum ada laporan atau artikel ilmiah yang diterbitkan. Tersedia bahan kerja untuk diunduh.'));
    const reset=el('button','Hapus filter','action secondary');
    reset.type='button';
    reset.onclick=()=>{
      for(const control of [query,category,...extra.values()])control.value='';
      update();
      query.focus();
    };
    filters.append(reset);
  }
  root.append(heading, filters, count, grid);

  function update() {
    const term = query.value.trim().toLowerCase();
    const matches = items.filter(item =>
      (!category.value || item.category === category.value) &&
      [...extra].every(([key,input])=>!input.value||item[key]===input.value) &&
      [item.title, item.summary, item.body, item.category,publicationInfo(item),item.abstract,item.doi].join(' ').toLowerCase().includes(term)
    );
    count.textContent = matches.length + ' konten';
    grid.replaceChildren(...matches.map(card));
    if (!matches.length) grid.append(notice('Belum ada konten yang sesuai.'));
  }
  query.addEventListener('input', update);
  category.addEventListener('change', update);
  update();
}

function renderExpertise(item, items) {
  document.getElementById('heading').textContent = item.title;
  document.getElementById('intro').textContent = item.summary;
  const summary = el('article', null, 'expertise-summary');
  const image = catalogImage(item, true);
  if (image) summary.append(image);
  const copy = el('div');
  copy.append(el('span', item.category, 'chip'), el('h2', item.focusTitle || item.title),
    el('p', item.body), link('Diskusikan kebutuhan ini', 'hub.html?section=contact&topic=' + encodeURIComponent(item.title), 'action'));
  summary.append(copy);
  root.append(summary);
  if (Array.isArray(item.focus)) {
    const grid = el('div', null, 'hub-grid focus-grid');
    item.focus.forEach(([title, description], index) => {
      const box = el('article', null, 'panel');
      box.append(el('span', String(index + 1).padStart(2, '0'), 'feature-num'),
        el('h3', title), el('p', description));
      grid.append(box);
    });
    root.append(el('h2', 'Fokus keahlian'), grid);
  }
  const related = items.filter(entry => entry.kind === 'expertise' && entry.slug !== item.slug);
  if (related.length) {
    const grid = el('div', null, 'hub-grid');
    grid.append(...related.map(card));
    root.append(el('h2', 'Keahlian lainnya'), grid);
  }
}

function renderDetail(item, items) {
  if (item.kind === 'expertise') return renderExpertise(item, items);
  const sectionLabel = sections[item.kind][0];
  const box = el('article', null, 'detail panel');
  box.append(
    link('← Kembali ke ' + sectionLabel, 'hub.html?section=' + item.kind, 'text-link'),
    el('h2', item.title),
    el('p', item.category || '', 'small'),
    el('p', item.summary || '')
  );
  if (item.status) box.append(notice(item.status));
  if (item.date) box.append(el('p', item.date));
  const image = catalogImage(item, true);
  if (image) box.append(image);
  box.append(el('p', item.body || ''));
  if (item.kind==='publications') {
    box.append(el('p',publicationInfo(item),'small'));
    if(item.abstract) box.append(el('h3','Abstrak'),el('p',item.abstract));
    if(item.doi) box.append(link('DOI '+item.doi,'https://doi.org/'+item.doi,'text-link'));
    if(item.sourceUrl) box.append(link(' Buka sumber',item.sourceUrl,'text-link'));
  }
  const source = item.url && safeUrl(item.url);
  if (source && item.kind==='publications' && item.approved===true && /^resources\/[\w/-]+\.(pdf|txt)$/.test(item.url)){
    const download=link('Unduh '+item.url.split('.').pop().toUpperCase(),source,'action');
    download.download='';
    box.append(download);
  } else if(source && item.kind!=='publications') box.append(link('Buka sumber / unduh →', source, 'action'));
  if (['services', 'programs', 'expertise'].includes(item.kind)) {
    box.append(link('Diskusikan kebutuhan ini', 'hub.html?section=contact&topic=' + encodeURIComponent(item.title), 'action'));
  }

  const related = items.filter(entry => entry.kind === item.kind && entry.slug !== item.slug);
  if (item.kind === 'programs') {
    const articles = items.filter(entry => entry.articlePath && entry.program === item.slug);
    const section = el('section', null, 'hub-related');
    section.append(el('h3', 'Bacaan program'));
    for (const entry of articles.slice(0, 3)) {
      const row = el('p');
      row.append(link(entry.title, detailUrl(entry), 'text-link'));
      section.append(row);
    }
    section.append(link('Jelajahi Insights →', 'insights.html?program='+encodeURIComponent(item.slug), 'text-link'));
    box.append(section);
  }
  if (related.length) {
    const nearby = related.filter(entry => entry.category === item.category);
    const suggestions = [...new Set([...nearby, ...related])].slice(0, 3);
    const relatedSection = el('section', null, 'hub-related');
    const list = el('ul');
    for (const suggestion of suggestions) {
      const row = el('li');
      row.append(link(suggestion.title, detailUrl(suggestion), 'text-link'));
      list.append(row);
    }
    relatedSection.append(el('h3', 'Konten terkait'), list);
    box.append(relatedSection);
  }
  root.append(box);
}

function updateMetadata(title, description, route, indexable, item) {
  const label = title + ' | OxyGen';
  document.title = label;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = label;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[name="robots"]').content = indexable ? 'index,follow' : 'noindex,follow';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (indexable) {
    const url = new URL(route, 'https://oxygengeneration.github.io/').href;
    const canonicalLink = canonical || el('link');
    const schema=el('script');
    schema.type='application/ld+json';
    const metadata={'@context':'https://schema.org','@type':'WebPage',name:label,description,url,inLanguage:'id'};
    if(item?.kind==='publications'){
      const work={'@type':item.category==='Artikel ilmiah'?'ScholarlyArticle':'CreativeWork',
        name:item.title,description:item.summary,url,genre:item.category};
      if(item.doi)work.identifier='https://doi.org/'+item.doi;
      if(item.abstract)work.abstract=item.abstract;
      if(item.sourceUrl)work.sameAs=item.sourceUrl;
      if(item.url && item.approved)work.encoding={'@type':'MediaObject',contentUrl:new URL(item.url,url).href,
        encodingFormat:item.url.endsWith('.pdf')?'application/pdf':'text/plain'};
      metadata.mainEntity=work;
    }
    metadata.isPartOf={'@id':'https://oxygengeneration.github.io/#website'};
    metadata.breadcrumb={'@type':'BreadcrumbList',itemListElement:[
      ['Beranda','https://oxygengeneration.github.io/'],
      ...(item?[[sections[item.kind][0],new URL('hub.html?section='+item.kind,url).href]]:[]),
      [title,url]
    ].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
    schema.textContent=JSON.stringify(metadata);
    document.head.append(schema);
    canonicalLink.rel = 'canonical';
    canonicalLink.href = url;
    if (!canonical) document.head.append(canonicalLink);
    document.querySelector('meta[property="og:url"]').content = url;
  } else {
    canonical?.remove();
  }
}
function field(form,name,label,type='text',required=true,options=[]){const l=el('label',label), n=el(type==='textarea'?'textarea':type==='select'?'select':'input');n.name=name;n.required=required;if(n.tagName==='INPUT')n.type=type;if(type==='select')for(const o of options)n.append(new Option(o,o));n.maxLength=type==='textarea'?3000:200;l.append(n);form.append(l);return n}
function renderEmailContact(kind){
 const panel=el('div',null,'panel');
 const email='oxygenreactiono2@gmail.com';
 const subject=(params.get('topic')||'').replace(/[\r\n]/g,' ').slice(0,120)||(kind==='career'?'Minat relawan / magang OxyGen':kind==='partnership'?'Kemitraan OxyGen':'Konsultasi OxyGen');
 const draft='Halo OxyGen,\n\nSaya ingin berdiskusi mengenai '+subject+'.\n\nNama:\nOrganisasi (opsional):\nKebutuhan atau pesan:\n\nTerima kasih.';
 panel.append(el('h2',kind==='career'?'Hubungi tim relawan':'Hubungi tim OxyGen'),notice('Website publik ini belum memiliki penyimpanan formulir. Tombol berikut membuka draf di aplikasi email Anda; pesan baru terkirim setelah Anda mengirimkannya sendiri.'),link('Buka draf email','mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft),'action'),el('p','Alamat email: '+email));root.append(panel);
 if(kind==='career')return;
 const form=el('form',null,'form-grid');
 const name=field(form,'name','Nama');
 name.autocomplete='name';
 const contact=field(form,'email','Email','email');
 contact.autocomplete='email';
 const org=field(form,'organization','Organisasi (opsional)','text',false);
 const need=field(form,'need','Jenis kebutuhan','select',true,
   kind==='partnership'?['Kemitraan','Edukasi','Riset bersama','Lainnya']:['Konsultasi','Pelatihan','Pengelolaan sampah','Riset','Lainnya']);
 const message=field(form,'message','Pesan','textarea');
 message.maxLength=1200;
 const consent=field(form,'privacy','Saya setuju data ini disertakan dalam draf email.','checkbox');
 consent.parentNode.className='contact-consent';
 const open=el('button','Siapkan draf dari formulir','action');
 const preview=el('button','Periksa draf','action secondary');
 preview.type='button';
 const review=el('textarea');
 review.readOnly=true;
 review.rows=8;
 review.setAttribute('aria-label','Draf email untuk ditinjau atau disalin');
 review.hidden=true;
 form.append(link('Kebijakan privasi','privacy.html','text-link'),preview,review,open);
 form.addEventListener('input',()=>{review.hidden=true;review.value='';});
 panel.append(form);
 for(const input of [name,message]) input.oninput=()=>input.setCustomValidity(input.value.trim()?'':'Kolom wajib diisi.');
 function prepare(send){
   if(!form.reportValidity())return;
   const text=['Halo OxyGen,','Nama: '+name.value.trim(),'Email: '+contact.value,
     org.value.trim()?'Organisasi: '+org.value.trim():'','Kebutuhan: '+need.value,message.value.trim()].filter(Boolean).join('\n');
   if(send)location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
   else {
     review.value=subject+'\n\n'+text;
     review.hidden=false;
     review.focus();
     review.select();
   }
 }
 preview.onclick=()=>prepare(false);
 form.onsubmit=event=>{
   event.preventDefault();
   prepare(true);
 };
}
function assessment(){const f=el('form',null,'panel form-grid');const goal=field(f,'goal','Tujuan utama','select',true,['Edukasi lingkungan','Pengelolaan sampah','Aksi komunitas','Riset dan data','Kampanye publik','Pelaporan dampak']);const org=field(f,'org','Jenis organisasi','select',true,['Sekolah / kampus','Komunitas','Perusahaan','Pemerintah','Individu']);const stage=field(f,'stage','Tahap program','select',true,['Belum mulai','Sudah berjalan','Ingin evaluasi']);const out=el('div');out.setAttribute('role','status');f.append(el('button','Lihat rekomendasi','action'),out);root.append(notice('Rekomendasi berbasis aturan sederhana, bukan penilaian ilmiah atau sertifikasi.'),f);f.addEventListener('submit',e=>{e.preventDefault();const map={'Edukasi lingkungan':['OxyGen Academy','training'],'Pengelolaan sampah':['Oxygen Reaction','community'],'Aksi komunitas':['Oxygen Reaction','community'],'Riset dan data':['OxyGen Lab','research'],'Kampanye publik':['Campaign Development','campaign'],'Pelaporan dampak':['Impact Reporting','reporting']};const [name,id]=map[goal.value];const next=stage.value==='Belum mulai'?'Mulai dari pemetaan kebutuhan dan baseline.':stage.value==='Sudah berjalan'?'Dokumentasikan aktivitas dan tinjau indikator.':'Bandingkan capaian dengan baseline dan target.';const text=`Rekomendasi: ${name}. Untuk ${org.value.toLowerCase()}: ${next}`;const dl=el('button','Unduh rekomendasi (.txt)','action secondary');dl.type='button';dl.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=link('unduh',u);a.download='oxygen-rekomendasi.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});out.replaceChildren(notice(text),link('Detail layanan','hub.html?section=services&item='+id,'action'),document.createTextNode(' '),dl,document.createTextNode(' '),link('Konsultasi','hub.html?section=contact&topic='+encodeURIComponent(name),'text-link'))})}
async function start() {
  const [heading, intro] = sections[section];
  updateMetadata(heading, intro, '', false);
  document.getElementById('heading').textContent = heading;
  document.getElementById('crumb').textContent = heading;
  document.getElementById('intro').textContent = section === 'expertise'
    ? 'Jelajahi aksi iklim, pengelolaan sampah, konservasi air, dan komunikasi lingkungan.' : intro;
  const tabs = document.getElementById('tabs');
  for (const [key, [label]] of Object.entries(sections)) {
    const tab = link(label, 'hub.html?section=' + key);
    if (key === section) tab.setAttribute('aria-current', 'page');
    tabs.append(tab);
  }
  const active = tabs.querySelector('[aria-current]');
  if (active && tabs.scrollWidth > tabs.clientWidth) {
    tabs.scrollLeft = active.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
  }

  root.replaceChildren();
  if (section === 'news' && !slug) {
    root.append(link('Buka arsip OxyGen Insights →', 'insights.html', 'action'));
  }
  if (section === 'contact' || section === 'partnership') {
    if (section === 'partnership') {
      updateMetadata(heading, intro, 'hub.html?section=partnership', true);
      root.append(el('p', 'OxyGen terbuka untuk kolaborasi dengan sekolah, kampus, komunitas, perusahaan, dan pemerintah. Sertakan tujuan dan ruang lingkup yang ingin dibahas.'));
    } else {
      updateMetadata(heading, intro, 'hub.html?section=contact', true);
    }
    renderEmailContact(section === 'partnership' ? 'partnership' : 'consultation');
    return;
  }
  if (section === 'assessment') {
    updateMetadata(heading, intro, 'hub.html?section=assessment', true);
    assessment();
    return;
  }
  if (section === 'careers') renderEmailContact('career');
  if (section === 'impact') {
    updateMetadata(heading, intro, 'hub.html?section=impact', true);
    renderImpact();
  }

  const status = notice('Memuat katalog…');
  status.setAttribute('role', 'status');
  root.append(status);
  let data;
  try {
    if (typeof OxyGenCatalog === 'undefined') {
      throw new Error('Skrip katalog gagal dimuat. Silakan muat ulang halaman.');
    }
    data = await OxyGenCatalog.load();
  } catch (error) {
    status.textContent = error.message;
    return;
  }
  status.remove();

  const items = data.filter(item => section === 'search' || item.kind === section);
  if (slug) {
    const item = items.find(entry => entry.slug === slug);
    if (item) {
      if (item.articlePath) {
        root.append(link(item.title, item.articlePath, 'text-link'));
        return;
      }
      const detailsIndexable = ['services', 'expertise', 'programs', 'publications', 'news'].includes(item.kind);
      updateMetadata(item.title, item.summary || intro, detailUrl(item), detailsIndexable,item);
      const crumb = document.getElementById('crumb');
      crumb.replaceChildren(link(sections[item.kind][0], 'hub.html?section=' + item.kind), document.createTextNode(' / ' + item.title));
      renderDetail(item, data);
    }
    else root.append(notice('Konten tidak ditemukan.'), link('Kembali ke katalog', 'hub.html?section=' + section, 'text-link'));
    return;
  }
  if (items.length) {
    if (section !== 'search' && section !== 'projects') updateMetadata(heading, intro, 'hub.html?section=' + section, true);
    renderList(items);
    return;
  }

  const emptyStates = {
    news: 'Belum ada artikel yang dipublikasikan. Anda dapat melihat materi di bagian Publikasi.',
    events: 'Belum ada agenda yang diumumkan.',
    team: 'Profil tim belum diumumkan.',
    careers: 'Belum ada lowongan resmi. Anda dapat menyampaikan minat melalui email.'
  };
  if (section !== 'impact') {
    root.append(notice(emptyStates[section] || 'Belum ada konten di bagian ini.'));
    if (section === 'news') root.append(link('Lihat publikasi', 'hub.html?section=publications', 'text-link'));
  }
}

function renderImpact() {
  root.append(notice('Pengelola OxyGen melaporkan lebih dari 300 partisipan dan lebih dari 20 acara. Laporan tahunan resmi belum tersedia.'), el('h2', 'Kerangka indikator'));
  const grid = el('div', null, 'feature-grid');
  for (const [title, description] of [
    ['Partisipasi', 'Jumlah peserta dan mitra unik.'],
    ['Aksi', 'Jumlah dan frekuensi kegiatan.'],
    ['Perilaku', 'Perubahan melalui instrumen evaluasi.'],
    ['Lingkungan', 'Sampah terpilah, pohon tertanam, atau area dipulihkan.']
  ]) {
    const card = el('div', null, 'panel');
    card.append(el('h3', title), el('p', description));
    grid.append(card);
  }
  root.append(grid, link('Unduh template pengukuran', 'resources/checklist-aksi.txt', 'action'));
}
start();
