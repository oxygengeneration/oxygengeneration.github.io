import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync} from 'node:fs';
import {esc as e, check, markdown, asset, https} from './markdown.mjs';
import {archive, article, page} from './layouts.mjs';
import {formats, skeleton} from './templates.mjs';

if (process.argv[2]==='--new') {
  const [, , ,type,slug]=process.argv;
  const draft=skeleton(type,slug);
  mkdirSync('drafts',{recursive:true});
  writeFileSync('drafts/'+slug+'.draft.md',draft,{flag:'wx'});
  console.log('drafts/'+slug+'.draft.md');
  process.exit(0);
}
check(process.argv.length===2 || (process.argv.length===3 && ['--demo','--review'].includes(process.argv[2])),'Opsi build tidak dikenal');

const site = 'https://oxygengeneration.github.io/';
const review = process.argv.includes('--review');
const demo = review || process.argv.includes('--demo');
const folder = review ? 'preview-activities/' : demo ? 'preview-insights/' : 'insights/';
const source = review ? 'drafts/activities' : demo ? 'examples' : 'articles';
const read = p => readFileSync(p,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const categories = ['Artikel & Edukasi','Research & Innovation','Publikasi & Laporan','Berita OxyGen','Field Stories','Community Stories','Perspektif','Environmental Guides'];
const programs = Object.fromEntries(JSON.parse(read('data/content.json')).filter(x=>x.kind==='programs').map(x=>[x.slug,x.title]));
const templates = Object.keys(formats);
const text = x => typeof x==='string' && x.trim();
const date = x => /^\d{4}-\d\d-\d\d$/.test(x) && new Date(x).toISOString().slice(0,10)===x;
const items = [];
for (const file of readdirSync(source).sort().filter(x=>x.endsWith('.md'))) {
  const match = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(read(source+'/'+file));
  check(match,'Metadata JSON diperlukan: '+file);
  const a = JSON.parse(match[1]);
  if (a.status==='draft') throw new Error('Pindahkan draft ke luar repositori sebelum build: '+file);
  check(a.status===(review?'review':demo?'demo':'published'), 'Status tidak cocok: '+file);
  check(a.confidential===false || (a.confidential===undefined && (demo || a.template!=='research')),
    'Naskah rahasia atau riset belum ditinjau: '+file);
  check(text(a.slug) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && file===a.slug+'.md' && a.slug!=='index','Slug tidak valid: '+file);
  check(['title','excerpt','imageCredit','imageAlt','caption'].every(k=>text(a[k])) && (demo || (text(a.author)&&text(a.bio))), 'Lengkapi metadata '+file);
  check(categories.includes(a.category) && text(a.program) && Object.hasOwn(programs,a.program) && templates.includes(a.template),'Taksonomi '+file);
  check(review && a.datePublished==='' && a.dateModified==='' || date(a.datePublished)&&date(a.dateModified)&&a.dateModified>=a.datePublished,'Tanggal '+file);
  check(demo || a.dateModified <= new Date(Date.now()+7*3600000).toISOString().slice(0,10),'Tanggal mendatang '+file);
  check(Array.isArray(a.tags)&&a.tags.length&&a.tags.every(text)&&typeof a.featured==='boolean'&&Array.isArray(a.references),'Tag/rujukan '+file);
  check(!a.reviewer||text(a.reviewer),'Reviewer '+file);
  asset(a.coverImage);
  check(a.illustration===undefined || typeof a.illustration==='boolean','Jenis foto '+file);
  if(a.gallery!==undefined) {
    check(Array.isArray(a.gallery),'Format galeri '+file);
    for(const g of a.gallery) {
      asset(g.image);
      check([g.alt,g.caption,g.credit].every(text),'Metadata galeri '+file);
    }
  }
  if(a.downloadUrl) asset(a.downloadUrl,/\.pdf$/);
  for(const ref of a.references) {
    check(text(ref.title) && (ref.url||ref.doi),'Judul dan tautan referensi');
    if(ref.url) https(ref.url);
    if(ref.doi) check(/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(ref.doi),'DOI tidak valid');
  }
  if(a.template==='research') check(a.references.length,'Riset memerlukan referensi');
  items.push({...a,...markdown(match[2],'../'),path:folder+a.slug+'.html',programName:programs[a.program]});
}
if (!review) items.sort((a,b)=>b.datePublished.localeCompare(a.datePublished)||a.slug.localeCompare(b.slug));
const archivePath = demo ? folder+'index.html' : 'insights.html';
const ctx = {site, demo, programs, categories, items, archivePath};
const output = new Map();
output.set(archivePath,page(ctx,archive(ctx)));
for (const a of items) output.set(a.path,page(ctx,article(ctx,a),a));
if (!demo || review) {
  const index = items.map(({slug,title,excerpt,category,tags,author,datePublished,dateModified,program,coverImage,imageAlt,illustration=true,minutes,path,status})=>
    ({slug,title,excerpt,category,tags,author,datePublished,dateModified,program,coverImage,imageAlt,illustration,minutes,path,status}));
  output.set(review ? folder+'articles.json' : 'data/articles.json',JSON.stringify(index,null,2)+'\n');
}
if (!demo) {
  output.set('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>OxyGen Insights</title><link>${site}insights.html</link><description>Artikel dan panduan lingkungan OxyGen</description><language>id</language>
${items.map(a=>`<item><title>${e(a.title)}</title><description>${e(a.excerpt)}</description><link>${site}${a.path}</link><guid>${site}${a.path}</guid><category>${e(a.category)}</category><pubDate>${new Date(a.datePublished+'T00:00:00+07:00').toUTCString()}</pubDate></item>`).join('\n')}
</channel></rss>\n`);
  const sitemap = read('sitemap.xml').replace(/\s*<!-- insights:start -->[\s\S]*?<!-- insights:end -->/,'');
  check(sitemap.includes('</urlset>'),'Sitemap tidak valid');
  output.set('sitemap.xml',sitemap.replace('</urlset>',`  <!-- insights:start -->
  <url><loc>${site}insights.html</loc></url>
${items.map(a=>`  <url><loc>${site}${a.path}</loc><lastmod>${a.dateModified}</lastmod></url>\n`).join('')}  <!-- insights:end -->
</urlset>`));
}
mkdirSync(folder,{recursive:true});
const marker='<!-- Generated by build-insights.mjs -->';
for (const file of output.keys()) {
  if(file.endsWith('.html') && existsSync(file)) check(read(file).includes(marker),'Berkas manual: '+file);
}
for(const name of readdirSync(folder)) {
  const p=folder+name;
  if(name.endsWith('.html') && !output.has(p) && read(p).includes(marker)) unlinkSync(p);
}
for(const [file,body] of output) {
  const html=file.endsWith('.html');
  writeFileSync(file,html?body.replace('<html lang="id">',marker+'\n<html lang="id">'):body);
}
console.log(archivePath,items.length,'artikel',demo?'demo':'terbit');
