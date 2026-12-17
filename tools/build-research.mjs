import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,unlinkSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {esc,check} from './markdown.mjs';
import {trail} from './seo.mjs';
import {documentFile} from './publications.mjs';

const origin='https://oxygengeneration.github.io/';
const marker='<!-- OxyGen scientific publication -->';
const read=file=>readFileSync(file,'utf8').replaceAll('\r','');
const text=value=>typeof value==='string'&&value.trim().length>0;
const attrs=(name,value)=>'<meta name="'+name+'" content="'+esc(value)+'">';
const allowed='slug title authors date topic abstract keywords doi issue pdf affiliations verifiedAuthors orcids received revised accepted sections status approved confidential'.split(' ');

const sections=['Introduction','Materials and Methods','Results and Discussion','Conclusion','Acknowledgements','Conflict of Interest','References'];
const concepts=[
  ['pirolisis','Development of Plastic Waste Pyrolysis Technology for Alternative Fuel Production','Waste Management','Environmental Technology',['Pyrolysis','Plastic Waste','Alternative Fuel','Waste Valorization']],
  ['biosorben','Development of Biomass-Based Biosorbent Materials','Water Treatment','Environmental Chemistry',['Biomass','Biosorbents']],
  ['bokashi','Optimization of Livestock Manure Bokashi','Organic Waste','Circular Economy',['Bokashi','Composting']]
].map(([slug,title,topic,area,keywords])=>({concept:true,slug:'konsep-'+slug,title,topic,area,keywords,authors:[]}));
export function researchPages(records,layout){
  check(Array.isArray(records),'Indeks ilmiah harus berupa daftar');
  const slugs=new Set();
  for(const item of records){
    check(item?.status==='published'&&item.approved===true&&item.confidential===false,'Hanya naskah yang disetujui dan terbuka boleh masuk indeks');
    check(Object.keys(item).every(k=>allowed.includes(k)),'Bidang internal tidak diizinkan');
    check(text(item.slug)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug)&&item.slug.length<=90&&!slugs.has(item.slug),'Slug publikasi tidak valid atau ganda');
    check(!item.slug.startsWith('konsep-'),'Awalan konsep dicadangkan');
    slugs.add(item.slug);
    check([item.title,item.topic,item.abstract,item.date].every(text)&&[item.authors,item.keywords].every(a=>Array.isArray(a)&&a.length&&a.every(text)),'Metadata ilmiah belum lengkap');
    check(/^\d{4}-\d\d-\d\d$/.test(item.date)&&new Date(item.date).toISOString().slice(0,10)===item.date&&item.date<=new Date(Date.now()+25200000).toISOString().slice(0,10),'Tanggal terbit tidak sah');
    check(item.issue===undefined||text(item.issue),'Edisi tidak sah');
    check(item.doi===undefined||text(item.doi)&&/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(item.doi),'DOI tidak sah');
    if(item.verifiedAuthors!==undefined)check(Array.isArray(item.verifiedAuthors)&&item.verifiedAuthors.length===item.authors.length&&item.verifiedAuthors.every(v=>typeof v==='boolean'),'Konfirmasi penulis tidak sah');
    if(item.sections!==undefined)check(item.sections&&typeof item.sections==='object'&&!Array.isArray(item.sections)&&Object.entries(item.sections).every(([key,v])=>sections.includes(key)&&text(v)),'Bagian naskah tidak sah');
    for(const field of ['affiliations','orcids'])if(item[field]!==undefined)
      check(Array.isArray(item[field])&&item[field].length===item.authors.length&&item[field].every(v=>v===null||text(v)&&(field!=='orcids'||/^\d{4}-\d{4}-\d{4}-\d{3}[0-9X]$/.test(v))),'Identitas penulis tidak sah');
    const dates=[item.received,item.revised,item.accepted,item.date].filter(d=>d!==undefined);
    check(dates.every((d,i)=>text(d)&&new Date(d).toISOString().slice(0,10)===d&&(!i||dates[i-1]<=d)),'Urutan tanggal tidak sah');
    if(item.pdf!==undefined){
      check(text(item.pdf)&&/^resources\/[\w/-]+\.pdf$/.test(item.pdf),'PDF harus lokal');
      documentFile(item.pdf);
    }
  }
  const items=[...records].sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug));
  const path=r=>'research/'+r.slug+'.html';
  const output=new Map();
  function page(content,r){
    const p=r?'../':'';
    const file=r?path(r):'research.html';
    const title=(r?esc(r.title)+' | ':'')+'OxyGen Research &amp; Publications';
    const published=r&&!r.concept;
    const summary=esc(r?.concept?'Contoh struktur artikel ilmiah untuk '+r.title+'. Belum diterbitkan.':r?r.abstract.slice(0,180):'Portal publikasi ilmiah OxyGen tentang lingkungan, teknologi, dan keberlanjutan. Cari penelitian dan pelajari panduan penerbitan.');
    const link=origin+file;
    const structured=published?{'@context':'https://schema.org','@type':'ScholarlyArticle',url:link,headline:r.title,datePublished:r.date,author:r.authors.map((name,i)=>r.verifiedAuthors?.[i]?{'@type':'Person',name,...(r.orcids?.[i]?{url:'https://orcid.org/'+r.orcids[i]}:{})}:null).filter(Boolean),publisher:{'@type':'Organization','@id':origin+'#organization',name:'Oxygen Generation'},abstract:r.abstract,keywords:r.keywords,identifier:r.doi}:
      {'@context':'https://schema.org','@type':'CollectionPage',url:link,name:'OxyGen Research & Publications'};
    if(published&&!structured.author.length)delete structured.author;
    return `<!doctype html>
<html lang="id">
${marker}
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${summary}">
${r?.concept?'<meta name="robots" content="noindex,nofollow">':''}
<link rel="canonical" href="${link}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${summary}">
<meta property="og:type" content="${r?'article':'website'}"><meta property="og:url" content="${link}">
<meta property="og:image" content="${origin}assets/services/water-river.webp">
${published?[attrs('citation_title',r.title),...r.authors.map(a=>attrs('citation_author',a)),attrs('citation_publication_date',r.date.replaceAll('-','/')),r.doi?attrs('citation_doi',r.doi):'',r.pdf?attrs('citation_pdf_url',origin+r.pdf):''].join('\n'):''}
${r?.concept?'':'<script type="application/ld+json">'+JSON.stringify(structured).replaceAll('<','\\u003c')+'</script>'}
${r?.concept?'':trail([['Research & Publications',origin+'research.html'],...(r?[[r.title,link]]:[])])}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${p}Logo-o2.png">
${['style','extra','editorial','oxy-ai','research'].map(k=>'<link rel="stylesheet" href="'+p+k+'.css">').join('\n')}
<script defer src="${p}header.js"></script>
<script defer src="${p}analytics.js"></script>
<script type="module" src="${p}oxy-ai.js"></script>
<script defer src="${p}research.js"></script>
</head>
<body class="rp">
<a href="#main" class="skip-link">Lewati ke konten</a>
<header class="rp-header"><div class="rp-wrap">
<a class="rp-brand" href="${p}research.html"><img width="30" height="30" src="${p}assets/icons/oxygen-mark.svg" alt=""><span>OxyGen Research &amp; Publications<small>Research · Innovation · Scientific Publishing</small></span></a>
<nav class="nav-actions" aria-label="Navigasi utama"><a href="${p}research.html#catalog" aria-label="Cari publikasi" id="rp-search"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg></a></nav>
</div></header>
<main id="main">${content}</main>
<footer class="footer"><div class="rp-wrap"><a href="${p}index.html">Beranda OxyGen</a><a href="${p}topik.html">Topik lingkungan</a><a href="${p}privacy.html">Kebijakan privasi</a><a class="redaksi-login" href="https://oxygen-cms.oxygenreactiono2.workers.dev/" rel="noreferrer nofollow">Login Redaksi</a></div></footer>
</body></html>\n`;
  }
  const list=rows=>rows.map(r=>'<li><a href="'+path(r)+'">'+esc(r.title)+'</a></li>').join('');
  const examples=items.length?[]:concepts;
  const pdf=r=>r.pdf?'<a class="rp-button" href="../'+esc(r.pdf)+'" download>⇩ Download PDF</a>':'<button disabled title="PDF belum tersedia">⇩ Download PDF</button>';
  for(const r of [...items,...examples]){
    const byline=r.authors.map((a,i)=>[esc(a),esc(r.affiliations?.[i]||''),r.orcids?.[i]?'<a href="https://orcid.org/'+r.orcids[i]+'">ORCID '+r.orcids[i]+'</a>':''].filter(Boolean).join(' · ')).join('<br>');
    const detail=`<article class="rp-paper" ${r.concept?'data-concept':'data-science="'+r.slug+'"'}>
<nav><a href="../research.html">Home</a> / <a href="../research.html#catalog">Publications</a> / Research Article</nav>
<p class="rp-label">Research Article ${r.concept?'— Concept Preview · Belum diterbitkan':''}</p>
<h1>${esc(r.title)}</h1><p class="rp-by">${byline||'Nama penulis · Afiliasi institusi · ORCID'}</p>
<p>Received ${r.received||'—'} | Revised ${r.revised||'—'} | Accepted ${r.accepted||'—'} | Published ${r.date||'—'}</p>
<div class="rp-actions">${pdf(r)}<a href="#cite">❞ Cite this article</a><button hidden id="share">↗ Share</button></div>
<p id="shared" role="status"></p>
<h2 id="abstract">Abstract</h2><p>${esc(r.abstract||'Bagian ini memuat latar belakang, tujuan, metode, hasil utama, dan kesimpulan penelitian berdasarkan naskah asli penulis.')}</p>
<h3>Keywords</h3>${r.keywords.map(k=>'<span>'+esc(k)+'</span>').join(' ')}
<div class="rp-sections">${sections.map(s=>'<details><summary>'+s+'</summary><p>'+esc(r.sections?.[s]||'Informasi belum tersedia.')+'</p></details>').join('')}</div>
<h3 id="cite">How to Cite</h3><blockquote>${r.concept?'Author(s). (Year). Article title. Journal or publication name.':esc(r.authors.join(', ')+' ('+r.date.slice(0,4)+'). '+r.title+'. OxyGen Research & Publications'+(r.issue?', '+r.issue:'')+'. '+(r.doi?'https://doi.org/'+r.doi:origin+path(r)))}</blockquote>
${r.doi?'<a href="https://doi.org/'+esc(r.doi)+'">DOI '+esc(r.doi)+'</a>':'<p>DOI dan informasi bibliografi ditampilkan apabila tersedia secara resmi.</p>'}
</article>`;
    output.set(path(r),page(detail,r));
  }
  const options=values=>[...new Set(values)].map(v=>'<option>'+esc(v)+'</option>').join('');
  const issues=[...new Set(items.map(r=>r.issue).filter(Boolean))];
  const group=issue=>'<p>'+esc(issue)+'</p><ul>'+list(items.filter(r=>r.issue===issue))+'</ul>';
  const values={
    years:options(items.map(r=>r.date.slice(0,4))),
    topics:options([...items,...examples].map(r=>r.topic).sort()),
    current:issues.length?group(issues[0]):'<p>Belum ada edisi yang diterbitkan.</p>',
    archives:issues.length>1?issues.slice(1).map(group).join(''):'<p>Belum ada edisi terdahulu.</p>',
    results:(examples.length?'<p>Contoh susunan katalog penelitian · Belum ada publikasi ilmiah. Judul berikut hanya konsep.</p>':'')+
      [...items,...examples].map(r=>`<article data-year="${r.date?.slice(0,4)||''}" data-topic="${esc(r.topic)}" data-keywords="${esc([...r.keywords,r.doi||''].join(' '))}">
<small class="rp-label">${r.concept?'Research Topic · Konsep':esc(r.topic)+' · '+r.date}</small>
<h3><a href="${path(r)}">${esc(r.title)}</a></h3>
<p>${esc(r.concept?r.topic+' · '+r.area:r.authors.join(', '))}</p>
<a href="${path(r)}#abstract">▤ &nbsp; Abstract</a> &nbsp; ${r.pdf?'<a href="'+esc(r.pdf)+'" download>⇩ PDF</a>':'<span title="PDF belum tersedia">⇩ PDF —</span>'}</article>`).join('\n')
  };
  output.set('research.html',page(layout.replace(/{{(\w+)}}/g,(_,key)=>values[key])));
  return output;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const verify=process.argv.includes('--check');
  const records=JSON.parse(read('data/research.json'));
  const files=researchPages(records,read('tools/research.view'));
  const entries=[...files.keys()].filter(key=>!key.startsWith('research/konsep-')).sort().map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n');
  const map=read('sitemap.xml').replace(/  <!-- research:start -->[\s\S]*?  <!-- research:end -->\n/,'');
  check(map.includes('  <!-- catalog:start -->'),'Periksa penanda katalog di sitemap');
  files.set('sitemap.xml',map.replace('  <!-- catalog:start -->','  <!-- research:start -->\n'+entries+'\n  <!-- research:end -->\n  <!-- catalog:start -->'));
  const manifest='tools/pages-files.txt';
  const paths=read(manifest).trim().split('\n').filter(p=>!/^research\/[\w-]+\.html$/.test(p));
  const publicFiles=new Set([...paths,...records.map(item=>item.pdf).filter(Boolean),...files.keys(),'research.css','research.js','resources/kerangka-artikel-ilmiah.txt']);
  files.set(manifest,[...publicFiles].sort().join('\n')+'\n');
  for(const file of files.keys())if(file.endsWith('.html')&&existsSync(file))check(read(file).includes(marker),'Berkas manual: '+file);
  if(existsSync('research'))for(const name of readdirSync('research')){
    const file='research/'+name;
    if(name.endsWith('.html')&&!files.has(file)&&read(file).includes(marker)){
      check(!verify,'Keluaran lama: '+file);unlinkSync(file);
    }
  }
  for(const [file,body] of files)if(!existsSync(file)||read(file)!==body){
    check(!verify,'Perbarui '+file);
    if(file.startsWith('research/'))mkdirSync('research',{recursive:true});
    writeFileSync(file,body);
  }
}
