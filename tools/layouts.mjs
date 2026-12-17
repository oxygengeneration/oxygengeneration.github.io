import {esc as e, picture, https} from './markdown.mjs';
import {trail} from './seo.mjs';
import {formats} from './templates.mjs';
const date = s=>!s?'Pratinjau lokal':new Date(s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const creditLine=(caption,credit)=>[caption.replace(/^foto ilustrasi\b[\s:.,–—-]*/i,''),credit].filter(Boolean).map(e).join(' · ');
const badge = demo=>demo?'<span class="demo-label">Demo · belum terbit</span>':'';
const options = list=>list.map(x=>`<option>${e(x)}</option>`).join('');
export function page({demo,site,archivePath},main,a) {
  const p = demo||a?'../':'';
  const title=a?.seoTitle||(demo?'Demo · ':'')+(a?a.title:'OxyGen Insights')+' | OxyGen';
  const desc=a?.metaDescription||a?.excerpt||'Temukan artikel, cerita lapangan, riset dan panduan lingkungan menurut topik dan program OxyGen.';
  const url=site+(a?.path||archivePath);
  const cover=site+(a?.coverImage||'assets/hero/hero-main.webp');
  const publisher={'@type':'Organization','@id':site+'#organization',name:'Oxygen Generation',alternateName:'OxyGen',url:site,logo:site+'Logo-o2.png'};
  const author=a?.authorType==='Organization'?(a.author==='OxyGen'?publisher:{'@type':'Organization',name:a.author}):
    a?.authorVerified===true&&a.authorType==='Person'?{'@type':'Person',name:a.author,url:url+'#penulis'}:undefined;
  const schema = a && !demo ? { '@context':'https://schema.org','@type':'Article',headline:a.title,
    mainEntityOfPage:url,description:desc,image:[cover],datePublished:a.datePublished,dateModified:a.dateModified,
    author,publisher,
    url,inLanguage:'id',timeRequired:'PT'+a.minutes+'M',
    articleSection:a.category,keywords:a.tags,citation:a.references.map(r=>r.title)} : null;
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}">
${demo?'<meta name="robots" content="noindex,nofollow">':`<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}"><meta property="og:type" content="${a?'article':'website'}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${cover}">`}
${!demo&&!a?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:title,description:desc,url,inLanguage:'id'})}</script>`:''}${schema?`<meta property="og:image:alt" content="${e(a.imageAlt)}">
<meta property="article:published_time" content="${a.datePublished}">
<meta property="article:modified_time" content="${a.dateModified}">
<meta property="article:section" content="${e(a.category)}">
${a.tags.map(tag=>`<meta property="article:tag" content="${e(tag)}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`:''}
${demo?'':trail([['Insights',site+'insights.html'],...(a?[[a.title,url]]:[])])}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${p}Logo-o2.png"><link rel="alternate" type="application/rss+xml" title="OxyGen Insights" href="${p}feed.xml">
${['style','extra','editorial','insights','oxy-ai'].map(x=>`<link rel="stylesheet" href="${p}${x}.css">`).join('\n')}
<script defer src="${p}header.js"></script><script defer src="${p}insights.js"></script>
${demo?'':`<script defer src="${p}analytics.js"></script>`}
<script type="module" src="${p}oxy-ai.js"></script>
</head>
<body class="journal ${a?'reader ':''}has-dark-hero">
<a class="skip-link" href="#main">Lewati ke konten</a>
<header class="hub-nav" data-site-header><div class="container hub-nav-inner">
<a class="brand" href="${p}index.html"><img class="brand-logo" src="${p}assets/icons/oxygen-mark.svg" width="42" height="42" alt="">OxyGen</a>
<nav aria-label="Menu utama"><a href="${p}about.html">Tentang</a><a href="${p}hub.html?section=programs">Program</a><a href="${p}${archivePath}" aria-current="${a?'true':'page'}">Insights</a><a href="${p}hub.html?section=publications">Publikasi</a><a href="${p}hub.html?section=search">Cari</a><a class="nav-cta" href="${p}hub.html?section=contact">Konsultasi</a></nav></div>
${a?'<progress aria-label="Progres membaca" max="100" value="0"></progress>':''}</header>
<main id="main">${main}</main>
<footer class="footer"><div class="container"><strong>Oxygen Generation · OxyGen Insights</strong>
<nav aria-label="Navigasi bawah"><a href="${p}${archivePath}">Arsip</a><a href="${p}topik.html">Topik lingkungan</a><a href="${p}research.html">Publikasi ilmiah</a><a href="${p}privacy.html">Privasi</a><a href="mailto:oxygenreactiono2@gmail.com">Hubungi redaksi</a>${demo?'':'<a class="redaksi-login" href="https://oxygen-cms.oxygenreactiono2.workers.dev/" rel="noreferrer nofollow">Login Redaksi</a>'}</nav></div></footer>
</body></html>\n`;
}
function card(a,base,lead=false,featured=false) {
  return `<article class="story-card${lead?' lead':''}${featured?' is-featured':''}" data-author="${e(a.author||'')}" data-category="${e(a.category)}" data-tags="${e(JSON.stringify(a.tags))}" data-program="${a.program}" data-year="${a.datePublished.slice(0,4)}" data-date="${a.datePublished}" data-slug="${a.slug}">
<a class="story-link" href="${base}${a.path}" aria-label="Baca selengkapnya — ${e(a.title)}">
<figure>${picture(a.coverImage,a.imageAlt,base,lead)}</figure>
<div>${lead?'<b class="kicker">Pilihan redaksi</b>':''}<span class="topic">${e(a.category)}</span>
<h3>${e(a.title)}</h3><p>${e(a.excerpt)}</p>
<small>${date(a.datePublished)} · ${a.minutes} menit baca</small><span class="read-more">Baca selengkapnya →</span></div></a></article>`;
}
export function archive({items,demo,programs,categories}) {
  const p=demo?'../':'';
  const featured=items.find(x=>x.featured)||items[0];
  const values=key=>[...new Set(items.flatMap(x=>x[key]))].sort();
  return `<div class="journal-hero"><div class="container"><nav aria-label="Jejak navigasi"><a href="${p}index.html">Beranda</a> / Insights</nav>
<h1>OxyGen Insights</h1><p>Riset, cerita, dan panduan untuk memahami lingkungan di sekitar kita.</p>${badge(demo)}</div></div>
<div class="container archive">
${featured?`<section id="choice" aria-label="Sorotan"><h2 class="visually-hidden">Pilihan redaksi</h2>${card(featured,p,true)}</section>`:''}
<h2 id="archive-title" tabindex="-1">Artikel terbaru</h2>
<form class="facets" hidden aria-label="Filter artikel">
<label>Cari artikel<input type="search" name="q" placeholder="Judul, topik, penulis…"></label>
<label>Kategori<select name="category"><option value="">Semua kategori</option>${options(categories)}</select></label>
<label>Tag<select name="tag"><option value="">Semua tag</option>${options(values('tags'))}</select></label>
<label>Program<select name="program"><option value="">Semua program</option>${Object.entries(programs).map(([key,v])=>`<option value="${key}">${e(v)}</option>`).join('')}</select></label>
<label>Tahun<select name="year"><option value="">Semua tahun</option>${options([...new Set(items.map(x=>x.datePublished.slice(0,4)).filter(Boolean))].sort().reverse())}</select></label>
<label>Urutkan<select name="order"><option value="new">Terbaru</option><option value="old">Terlama</option><option value="az">Judul A–Z</option></select></label>
<label class="saved"><input type="checkbox" name="saved" value="1"> Tersimpan</label>
<button type="reset">Atur ulang</button><output aria-live="polite"></output></form>
<div class="stories" id="results">${items.map(a=>card(a,p,false,a===featured)).join('\n')}</div>
<nav class="pages" aria-label="Halaman artikel"></nav>
${!items.length?`<section class="empty"><h3>Belum ada artikel terbit</h3><p>Sambil menunggu tulisan pertama, pilih bahan belajar dari katalog OxyGen.</p>
<div class="stories">${[['services/water-river','Sungai di tengah hutan','Konservasi air','expertise&amp;item=water'],['services/climate-wind','Turbin angin di perbukitan','Aksi iklim','expertise&amp;item=climate'],['programs/academy-main','Catatan lokakarya','OxyGen Academy','programs&amp;item=academy']].map(([img,alt,title,link])=>`<article class="story-card"><figure>${picture('assets/'+img+'.webp',alt,'')}</figure><div><h3><a href="hub.html?section=${link}">${title}</a></h3></div></article>`).join('')}</div></section>`:''}
</div>`;
}

export function article({demo,items,archivePath,site},a) {
  const archive='../'+archivePath;
  const score=b=>Number(b.program===a.program)*2+Number(b.category===a.category)+b.tags.filter(t=>a.tags.includes(t)).length;
  const related=items.filter(b=>b!==a).sort((x,y)=>score(y)-score(x)).slice(0,3);
  const author=a.author||'Penulis belum ditetapkan';
  const tags=`<div class="tags">${a.tags.map(t=>`<a href="${archive}?tag=${encodeURIComponent(t)}">#${e(t)}</a>`).join('')}</div>`;
  const citation=[a.author,a.datePublished.slice(0,4),a.title,'OxyGen Insights',demo?'Demo lokal':site+a.path].filter(Boolean).join('. ');
  return `<article class="reading" data-slug="${a.slug}">
<nav class="crumb" aria-label="Jejak navigasi"><a href="../index.html">Beranda</a> / <a href="${archive}">Insights</a> / ${e(a.category)}</nav>
${badge(demo)}<div class="kicker">${formats[a.template][0]} · <a href="${archive}?category=${encodeURIComponent(a.category)}">${e(a.category)}</a></div>
${tags}
<h1>${e(a.title)}</h1><p class="subtitle">${e(a.excerpt)}</p>
<p class="byline">${a.authorType==='Organization'?'Diterbitkan oleh ':''}<a href="#penulis">${e(author)}</a>${a.reviewer?' · Ditinjau oleh '+e(a.reviewer):''} · ${a.datePublished?`<time datetime="${a.datePublished}">${date(a.datePublished)}</time>`:'Belum terbit'} · ${a.minutes} menit baca</p>
${a.dateModified!==a.datePublished?'<small>Diperbarui '+date(a.dateModified)+'</small>':''}
<div class="tools" hidden><button id="share">Bagikan</button><button id="copy-link">Salin tautan</button><button id="bookmark" aria-pressed="false">Simpan</button><button id="copy">Salin sitasi</button><output aria-live="polite"></output></div>
<figure class="cover">${picture(a.coverImage,a.imageAlt,'../',true)}<figcaption>${creditLine(a.caption,a.imageCredit)}</figcaption></figure>
${a.downloadUrl?`<a class="action" download href="../${a.downloadUrl}">Unduh PDF</a>`:''}
<details${a.minutes>=2?' open':''}><summary>Daftar isi</summary><ol>${a.toc}</ol></details>
<div class="prose">${a.html}</div>
${a.references.length?`<section><h2>Referensi</h2><ol>${a.references.map(r=>`<li>${r.url?`<a href="${https(r.url)}">${e(r.title)}</a>`:e(r.title)} ${r.doi?`<a href="https://doi.org/${e(r.doi)}">DOI ${e(r.doi)}</a>`:''}</li>`).join('')}</ol></section>`:''}
${a.gallery?.length?`<section><h2>Galeri</h2><div class="story-gallery">${a.gallery.map(g=>`<figure>${picture(g.image,g.alt,'../')}<figcaption>${creditLine(g.caption,g.credit)}</figcaption></figure>`).join('')}</div></section>`:''}
<p id="citation">${e(citation)}</p>
${tags}
<aside id="penulis" class="bio"><h2>${a.authorType==='Organization'?'Tentang penerbit':'Tentang penulis'}</h2><strong>${e(author)}</strong><p>${e(a.bio||'Profil akan ditambahkan setelah peninjauan redaksi.')}</p></aside>
<section class="program-link"><h2>Program terkait</h2><a href="../hub.html?section=programs&amp;item=${a.program}">${e(a.programName)} →</a>
<a class="action" href="../hub.html?section=contact&amp;topic=${encodeURIComponent(a.title)}">Diskusikan topik ini</a></section></article>
${related.length?`<section class="container related"><h2>Artikel terkait</h2><div class="stories">${related.map(x=>card(x,'../')).join('')}</div></section>`:''}`;
}
