import {validateSEO} from '../tools/seo.mjs';
import {sql,requireThat} from './auth.mjs';
const check=(ok,message='Periksa isian')=>requireThat(ok,400,message);
export const slugOK=s=>typeof s==='string'&&s.length<=80&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)&&!/^(index|con|nul|aux|prn|com\d|lpt\d)$/.test(s);
const safe=s=>typeof s==='string'&&!/[<>\u0000-\u0008]/.test(s)&&s.length<5000;
const text=s=>safe(s)&&s.trim();
const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const pick=(source,keys)=>{
  const out={};
  for(const key of keys.split(' ')){
    if(source?.[key]==null)continue;
    check(safe(source[key]),'Periksa '+key);
    out[key]=source[key].trim();
  }
  return out;
};
export function cleanArticle({meta,body},seed,strict=false){
  check(slugOK(meta?.slug)&&typeof body==='string'&&body.length<=80000,'Periksa slug atau panjang naskah');
  check(!/<[!/?a-z]|[\u0000-\u0008]|\]\((?!https:\/\/)/i.test(body),'HTML dan tautan non-HTTPS tidak diizinkan');
  validateSEO(meta);
  const m=pick(meta,'slug title seoTitle metaDescription canonical template program category excerpt author authorType bio reviewer datePublished dateModified coverImage imageAlt imageCredit caption downloadUrl');
  check(Array.isArray(meta.tags)&&meta.tags.length<=30&&meta.tags.every(t=>text(t)&&t.length<=80));
  m.tags=[...new Set(meta.tags)];
  m.featured=meta.featured===true;
  m.illustration=meta.illustration!==false;
  m.gallery=(meta.gallery||[]).map(g=>pick(g,'image alt caption credit'));
  m.references=(meta.references||[]).map(r=>pick(r,'title url doi'));
  check(m.gallery.length<=12&&m.references.length<=50);
  for(const p of [m.coverImage,...m.gallery.map(g=>g.image)].filter(Boolean))
    check(seed.media.some(a=>a.path===p),'Foto belum tersedia di Media');
  check(!m.downloadUrl||(seed.documents.includes(m.downloadUrl)&&m.downloadUrl.endsWith('.pdf')));
  for(const ref of m.references)check((!ref.url||https(ref.url))&&(!ref.doi||/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(ref.doi)),'Periksa URL atau DOI');
  if(strict){
    check(/^## .+/m.test(body),'Tambahkan setidaknya satu subjudul');
    check(body.trim()&&m.tags.length&&['title','author','bio','coverImage','imageAlt','imageCredit','caption','excerpt'].every(k=>text(m[k])),'Lengkapi naskah, tag, penulis dan metadata foto');
    check(seed.categories.includes(m.category)&&Object.hasOwn(seed.programs,m.program)&&Object.hasOwn(seed.templates,m.template),'Periksa kategori, program dan format');
    check([m.dateModified,m.datePublished].every(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d))&&m.datePublished<=m.dateModified&&m.dateModified<=new Date(Date.now()+25200000).toISOString().slice(0,10),'Periksa tanggal');
    check(!m.illustration||/foto ilustrasi/i.test(m.caption),'Cantumkan Foto ilustrasi');
    check(m.gallery.every(g=>[g.alt,g.caption,g.credit,g.image].every(text))&&m.references.every(r=>r.title&&(r.url||r.doi))&&(m.template!=='research'||m.references.length),'Lengkapi galeri dan referensi');
  }
  return {meta:{...m,status:'draft',confidential:true},body};
}
export function preview({meta,body}){
  const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const lines=body.split('\n').map(line=>{
    const [,prefix='',value]=/^(## |### |> |- )?(.*)$/.exec(line.replaceAll('\r',''));
    const tag=({'## ':'h2','### ':'h3','> ':'blockquote','- ':'li'})[prefix]||'p';
    return '<'+tag+'>'+escape(value).replace(/\+\+([^+]+)\+\+/g,'<u>$1</u>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')+'</'+tag+'>';
  });
  return '<!doctype html><html lang="id"><style>body{max-width:44rem;margin:auto;padding:1rem;font:18px/1.7 system-ui;overflow-wrap:anywhere}html[data-theme=dark]{color:#eff;background:#11312c}img{width:100%}</style><h1>'+escape(meta.title)+'</h1><p>'+escape(meta.excerpt)+'</p><img src="/'+meta.coverImage+'" alt=""><p>'+escape(meta.caption)+'</p>'+lines.join('');
}
export async function record(env,session,data,seed){
  requireThat(session.role!=='writer');
  const kind=data.kind, meta=data.meta;
  check(['programs','agenda','categories','tags','publications','services','expertise','portfolio','profile','contact','seo'].includes(kind)&&slugOK(meta?.slug));
  const item=pick(meta,'slug title category summary body date topic year program author abstract doi sourceUrl url');
  check(item.title&&(!item.sourceUrl||https(item.sourceUrl))&&(!item.url||seed.documents.includes(item.url)));
  if(kind==='agenda')check(/^\d{4}-\d\d-\d\d$/.test(item.date)&&Number.isFinite(Date.parse(item.date)));
  if(kind==='publications')check(item.summary&&seed.publicationTypes.includes(item.category));
  if(data.lifecycle){
    requireThat(session.role==='admin'&&['archived','deleted'].includes(data.lifecycle));
    item.lifecycle=data.lifecycle;
  }
  const version=crypto.randomUUID();
  const result=await sql(env,'INSERT INTO records VALUES(?,?,?,?) ON CONFLICT(kind,slug) DO UPDATE SET version=excluded.version, content=excluded.content WHERE version=? RETURNING version',
    kind,item.slug,version,JSON.stringify({...item,_author:session.uid}),data.version||'').first();
  requireThat(result,409,'Data berubah. Muat ulang.');
  return {record:item,version};
}
export function webp(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  const str=(i,n)=>String.fromCharCode(...bytes.slice(i,i+n));
  check(bytes.length>=30&&str(0,4)==='RIFF'&&str(8,8)==='WEBPVP8 '&&view.getUint32(4,true)===bytes.length-8&&
    20+2*Math.ceil(view.getUint32(16,true)/2)===bytes.length&&str(23,3)==='\x9d\x01\x2a','WebP statis tanpa metadata diperlukan');
  const width=view.getUint16(26,true)&16383,height=view.getUint16(28,true)&16383;
  check(width&&height&&width<=1600&&height<=2400,'Dimensi foto terlalu besar');
  return width;
}
