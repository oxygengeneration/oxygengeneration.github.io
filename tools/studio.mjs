import {validateSEO} from './seo.mjs';
import {nextReview,transitions} from '../cms/science.mjs';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {readFileSync, writeFileSync, realpathSync, mkdirSync, readdirSync, statSync, lstatSync} from 'node:fs';
import {join, resolve, sep, extname} from 'node:path';
import {homedir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {categories, programs, parseArticle} from './article.mjs';
import {formats, skeleton} from './templates.mjs';
import {article, page} from './layouts.mjs';
import {check, webpSize} from './markdown.mjs';
import {types as publicationTypes, fields as publicationFields, validatePublication} from './publications.mjs';

const site='https://oxygengeneration.github.io/';
const root=realpathSync('.');
const read=file=>readFileSync(file,'utf8').replaceAll('\r','');
const valid=s=>typeof s==='string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) &&
  s.length<=90 && !/^(index|aux|prn|con|nul|com\d|lpt\d)$/.test(s);
const image=/\.(png|jpe?g|webp)$/i;
function split(raw){
  const [,json,body]=/^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(raw);
  return {meta:JSON.parse(json),body};
}
const catalog=()=>JSON.parse(read('data/content.json')).filter(r=>r.kind==='publications');
function publication({meta,original,approved}){
  check(valid(meta?.slug),'Slug publikasi tidak valid');
  const existing=catalog().find(p=>p.slug===meta.slug);
  check(original ? original===meta.slug && existing : !existing,'Slug publikasi bentrok atau sudah berubah');
  check(approved===true && !meta.confidential,'Perlu persetujuan redaksi sebelum ekspor');
  const record={...existing,kind:'publications',approved:true};
  for(const key of publicationFields){
    delete record[key];
    if(typeof meta[key]==='string'&&meta[key].trim())record[key]=meta[key].trim();
  }
  return {record:validatePublication(record)};
}
function safeFile(path){
  return lstatSync(path,{throwIfNoEntry:false})?.isFile() && realpathSync(path)===resolve(path);
}
function media(rows){
  const sources=rows.map(row=>({slug:row.meta.slug,raw:JSON.stringify(row)}));
  return readdirSync('assets',{recursive:true,withFileTypes:true})
    .filter(f=>f.isFile()&&image.test(f.name)).map(f=>{
      const path=join(f.parentPath,f.name).replaceAll('\\','/');
      const small=path.replace(/-\d+w\.webp$/,'-640w.webp');
      const uses=sources.filter(r=>r.raw.includes(path)).map(r=>r.slug);
      let dimensions={};
      if(path.endsWith('.webp')&&safeFile(path)){
        try{dimensions=webpSize(path);}catch{ /* Browser reports unreadable files on the tile. */ }
      }
      return {path,...dimensions,size:statSync(path).size,uses:[...new Set(uses)],
        thumbnail:small!==path && safeFile(small)?small:path};
    });
}
function publicRows(){
  return readdirSync('articles').filter(f=>f.endsWith('.md')).map(f=>{
    const raw=read('articles/'+f);
    parseArticle(raw,f);
    return split(raw);
  });
}
export function studio(dir=join(homedir(),'.oxygen-studio','drafts')){
  mkdirSync(dir,{recursive:true,mode:0o700});
  const store=realpathSync(dir);
  check(!(store+sep).toLowerCase().startsWith((root+sep).toLowerCase()),'Gunakan direktori di luar proyek');
  const token=randomUUID();
  function reviews(){
    const rows=[];
    for(const file of readdirSync(store).sort()){
      if(!/^review-[A-Z0-9-]+-\d{6}\.json$/.test(file))continue;
      const path=join(store,file);
      if(lstatSync(path).isFile())rows.push(JSON.parse(read(path)));
    }
    return rows;
  }
  function review(data){
    const {code,revision}=data;
    const row=nextReview(data,reviews().filter(r=>r.code===code));
    writeFileSync(join(store,'review-'+code+'-'+String(revision+1).padStart(6,'0')+'.json'),JSON.stringify(row),{flag:'wx',mode:0o600});
    return row;
  }
  function drafts(){
    const latest=new Map();
    for(const file of readdirSync(store).sort()){
      if(!/^\d{13}-[a-f0-9-]{36}\.md$/.test(file)) continue;
      const path=join(store,file);
      if(!lstatSync(path).isFile()) continue;
      const row=split(read(path));
      const history=latest.get(row.meta.slug)?.history||[];
      history.push(file);
      latest.set(row.meta.slug,{...row,revision:file,history});
    }
    return latest;
  }
  function processArticle(action,{meta,body,revision,original,approved}){
    const slug=meta?.slug;
    if(meta)validateSEO(meta);
    check(valid(slug)&&typeof body==='string','Slug atau isi tidak valid');
    check(!original||original===slug,'Slug artikel terbit harus tetap');
    const existing=publicRows().find(r=>r.meta.slug===slug);
    check(!existing||original===slug,'Slug sudah terbit. Buka artikel tersebut untuk menyunting.');
    check(!existing||meta.datePublished===existing.meta.datePublished,'Pertahankan tanggal terbit awal');
    const last=drafts().get(slug);
    check(last?.revision===revision,'Draf sudah ada atau berubah. Muat ulang versi terbaru.');
    const serialize=published=>'---\n'+JSON.stringify({...meta,status:published?'published':'draft',
      confidential:!published},null,2)+'\n---\n'+body.trimEnd()+'\n';
    if(action==='save'){
      check(Array.isArray(meta.tags)&&meta.tags.every(t=>typeof t==='string') &&
        [meta.gallery,meta.references].every(v=>v===undefined||Array.isArray(v)&&v.every(entry=>entry&&typeof entry==='object')),'Metadata draf tidak valid');
      const next=Math.max(Date.now(),Number(last?.revision.slice(0,13)||0)+1);
      const name=next+'-'+randomUUID()+'.md';
      writeFileSync(join(store,name),serialize(false),{flag:'wx',mode:0o600});
      return {revision:name};
    }
    const raw=serialize(true);
    const item=parseArticle(raw,slug+'.md');
    const sources=[item.coverImage,...(item.gallery||[]).map(g=>g.image)];
    check(sources.every(p=>/^assets\/[\w/-]+\.webp$/.test(p)),'Gunakan turunan WebP publik yang sudah diperiksa');
    if(item.illustration!==false) check(/foto ilustrasi/i.test(item.caption),'Cantumkan Foto ilustrasi pada takarir');
    if(action==='export'){
      check(approved===true,'Persetujuan redaksi diperlukan');
      return {raw};
    }
    check(action==='preview','Perintah tidak tersedia');
    const ctx={site,demo:true,items:[item],archivePath:'insights.html',categories,programs};
    const html=page(ctx,article(ctx,item),item).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
      .replaceAll('../','/').replace(/<a\b[^>]*>/gi,'<span>').replaceAll('</a>','</span>');
    return {html};
  }
  return createServer(async(req,res)=>{
    const host='127.0.0.1:'+req.socket.localPort;
    res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-src 'self' about:; frame-ancestors 'none'; form-action 'none'");
    function send(data,type='application/json'){
      res.setHeader('Content-Type',type);
      res.end(type==='application/json'?JSON.stringify(data):data);
    }
    try{
      check(req.headers.host===host && (!req.headers.origin||req.headers.origin==='http://'+host) &&
        !['cross-site','same-site'].includes(req.headers['sec-fetch-site']),'Akses ditolak');
      const path=decodeURIComponent(req.url.split('?')[0]).slice(1);
      if(req.method==='POST'){
        check(req.headers.origin==='http://'+host && req.headers['x-studio']===token &&
          req.headers['content-type']==='application/json','Akses ditolak');
        let size=0;
        const chunks=[];
        for await(const chunk of req){
          size+=chunk.length;
          check(size<=512*1024,'Batas naskah 512 KiB');
          chunks.push(chunk);
        }
        const data=JSON.parse(Buffer.concat(chunks));
        if(path==='review')return send(review(data));
        if(path==='publication')return send(publication(data));
        if(path==='revision'){
          const last=drafts().get(data.slug);
          check(last?.history.includes(data.file),'Revisi tidak tersedia');
          return send({...split(read(join(store,data.file))),revision:last.revision,history:last.history});
        }
        return send(processArticle(path,data));
      }
      check(req.method==='GET','Metode tidak tersedia');
      if(!path)return send(read('tools/studio.view'),'text/html; charset=utf-8');
      if(path==='state'){
        const rows=publicRows();
        const local=[...drafts().values()];
        return send({token,rows,local,reviews:reviews(),transitions,media:media([...rows,...local]),categories,programs,
          publications:catalog(),publicationTypes,
          documents:readdirSync('resources',{recursive:true}).map(f=>'resources/'+f.replaceAll('\\','/'))
            .filter(f=>/^resources\/[\w/-]+\.(pdf|txt)$/.test(f)&&safeFile(f)),
          templates:Object.fromEntries(Object.keys(formats).map(k=>[k,split(skeleton(k,'baru'))]))});
      }
      if(path==='studio.js')return send(read('tools/studio.js'),'text/javascript; charset=utf-8');
      if(path==='photo.js')return send(read('tools/photo.js'),'text/javascript; charset=utf-8');
      if(path==='studio.css')return send(read('tools/studio.css'),'text/css');
      const types={'.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.css':'text/css'};
      check(/^(?:style|extra|editorial|insights|oxy-ai)\.css$/.test(path) ||
        /^assets\/[\w /-]+\.(?:webp|jpe?g|png|woff2)$/i.test(path)||path==='Logo-o2.png','Berkas tidak tersedia');
      check(realpathSync(path)===resolve(path),'Berkas tidak tersedia');
      send(readFileSync(path),types[extname(path).toLowerCase()]);
    }catch(error){
      res.statusCode=400;
      send({error:error.code?'Berkas tidak tersedia atau tidak dapat disimpan':error.message.slice(0,220)});
    }
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  studio().listen(5515,'127.0.0.1',()=>console.log('OxyGen Studio http://127.0.0.1:5515/'));
