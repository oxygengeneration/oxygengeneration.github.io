import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {origin,validateSEO} from '../tools/seo.mjs';
import {page} from '../tools/layouts.mjs';
const read=p=>readFileSync(p,'utf8');
const files=new Set(read('tools/pages-files.txt').trim().split(/\r?\n/));
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'));
assert.equal(new Set(urls).size,urls.length);
assert.ok(urls.every(url=>url.startsWith(origin)&&!/(preview-|draft|konsep-|studio|404\.html|section=search)/.test(url)));
assert.ok(read('robots.txt').includes('Sitemap: '+origin+'sitemap.xml'));
assert.ok(files.has('googlededab6a1f876714f.html'));
const titles=new Set(),descs=new Set(),types=new Set(),errors=[];
const catalog=JSON.parse(read('data/content.json'));
let links=0;
for(const file of files){
  assert(existsSync(file),file);
  if(!file.endsWith('.html')||file.startsWith('google'))continue;
  const html=read(file),url=origin+(file==='index.html'?'':file);
  if(file==='analytics-frame.html'){
    assert(html.includes('noindex,nofollow')&&!urls.includes(url));
    continue;
  }
  const check=(v,label)=>{if(!v)errors.push(file+' '+label)};
  const title=html.match(/<title>(.+?)<\/title>/)?.[1];
  const desc=html.match(/name="description" content="([^"]+)"/)?.[1];
  check(title&&!titles.has(title),'judul kosong atau duplikat');
  check(desc&&!descs.has(desc),'deskripsi kosong atau duplikat');
  titles.add(title);descs.add(desc);
  check(html.includes('rel="icon"'),'favicon');
  check((html.match(/<h1\b/g)||[]).length===1,'H1');
  for(const [,img] of html.matchAll(/(<img\b[^>]*>)/g))check(/\balt="/.test(img),'alt');
  for(const [,value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    const u=new URL(value.replaceAll('&amp;','&'),url);
    if(u.origin+'/'!==origin)continue;
    const target=decodeURIComponent(u.pathname.slice(1))||'index.html';
    if(target==='hub.html'&&u.searchParams.has('item')){
      check(catalog.some(row=>row.kind===u.searchParams.get('section')&&row.slug===u.searchParams.get('item')),'detail '+value);
    }
    check(files.has(target),'tautan '+value);
    if(u.hash&&files.has(target)&&target!=='hub.html')check(read(target).includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),'jangkar '+value);
    links++;
  }
  if(file==='hub.html')continue;
  if(/name="robots" content="noindex/.test(html)){check(!urls.includes(url),'noindex di sitemap');continue}
  check(urls.includes(url),'tidak di sitemap');
  check(html.includes('rel="canonical" href="'+url+'"'),'canonical');
  check(html.includes('property="og:url" content="'+url+'"'),'og:url');
  const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{
    const s=JSON.parse(m[1]);assert.equal(s['@context'],'https://schema.org');return s['@graph']||[s];
  });
  check(schemas.length,'JSON-LD');
  for(const s of schemas){
    types.add(s['@type']);
    if(s['@type']==='BreadcrumbList')check(s.itemListElement.every((b,i)=>b.position===i+1&&b.name&&urls.includes(b.item))&&s.itemListElement.at(-1).item===url,'breadcrumb');
    if(s['@type']==='Article')check(s.url===url&&s.headline&&s.datePublished&&s.publisher.name==='Oxygen Generation'&&s.image.length,'artikel');
    if(s['@type']==='Organization')check(s.url===origin&&s.logo===origin+'Logo-o2.png'&&s.alternateName.includes('OxyGen'),'organisasi');
  }
}
assert.deepEqual(errors,[]);
for(const type of ['Organization','WebSite','WebPage','BreadcrumbList','Article'])assert(types.has(type));
const a={slug:'uji',path:'insights/uji.html',title:'Judul',seoTitle:'Judul SEO & uji',metaDescription:'Deskripsi SEO',authorType:'Person',author:'Uji',tags:[],references:[]};
const render=()=>page({site:origin,archivePath:'insights.html'},'',a);
assert.match(render(),/<title>Judul SEO &amp; uji<\/title>/);
assert.match(render(),/name="description" content="Deskripsi SEO"/);
assert(!render().includes('"@type":"Person"'));
a.authorVerified=true;
assert(render().includes('"@type":"Person"'));
assert.throws(()=>validateSEO({...a,canonical:'https://example.org/'}));
assert.equal(validateSEO(a),origin+a.path);
console.log('OK',titles.size,'halaman,',links,'tautan lokal,',urls.length,'URL sitemap,',types.size,'jenis JSON-LD');
