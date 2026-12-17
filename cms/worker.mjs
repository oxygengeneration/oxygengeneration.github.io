import {authenticate,sql,requireThat as guard,hash} from './auth.mjs';
import {cleanArticle,record,preview,webp,slugOK} from './content.mjs';
import {nextReview,transitions} from './science.mjs';
const latest='SELECT * FROM revisions r WHERE NOT EXISTS(SELECT 1 FROM revisions n WHERE n.slug=r.slug AND n.parent=r.rev)';
const own=(s,row)=>s.role!=='writer'||row.owner===s.uid;
const present=row=>({...JSON.parse(row.content),revision:row.rev,phase:row.phase});
const asset=(env,path)=>env.ASSETS.fetch(new Request(env.ORIGIN+'/'+path));
async function state(env,s,full){
  const seed=await (await asset(env,'seed.json')).json();
  const {results}=await sql(env,'SELECT path,length(bytes) size FROM media WHERE owner=? OR ?=1',s.uid,Number(s.role!=='writer')).all();
  seed.media.push(...results.map(m=>({...m,thumbnail:m.path,uses:[],private:true})));
  if(full&&['editor','admin'].includes(s.role)){
    seed.transitions=transitions;
    seed.reviews=(await env.DB.prepare("SELECT content FROM records WHERE kind='science' ORDER BY slug").all()).results.flatMap(row=>JSON.parse(row.content));
  }
  const records=(await env.DB.prepare("SELECT * FROM records WHERE kind!='science'").all()).results;
  for(const {kind,version,content} of records){
    const entry={...JSON.parse(content),kind,version};
    const list=kind==='publications'?seed.publications:seed.records;
    const i=list.findIndex(r=>r.kind===kind&&r.slug===entry.slug);
    if(i===-1)list.push(entry);else list[i]=entry;
    if(kind==='categories'&&!seed.categories.includes(entry.title))seed.categories.push(entry.title);
    if(kind==='programs')seed.programs[entry.slug]=entry.title;
  }
  if(!full)return seed;
  const rows=(await sql(env,latest+' AND (owner=? OR ?=1) ORDER BY rev DESC LIMIT 101',s.uid,Number(s.role!=='writer')).all()).results;
  guard(rows.length<=100,503,'Kapasitas Studio tercapai. Hubungi pengelola.');
  const history=(await sql(env,'SELECT slug,rev FROM revisions WHERE owner=? OR ?=1 ORDER BY rev',s.uid,Number(s.role!=='writer')).all()).results;
  const local=rows.map(r=>({...present(r),history:history.filter(h=>h.slug===r.slug).map(h=>h.rev)}));
  const assets=new Map(seed.media.map(m=>[m.path,m]));
  for(const r of local)for(const path of [r.meta.coverImage,...r.meta.gallery.map(g=>g.image)])
    assets.get(path)?.uses.push(r.meta.slug);
  return {...seed,local,token:s.csrf,role:s.role};
}
async function workflow(env,s,path,p){
  const slug=p.slug??p.meta?.slug;
  guard(slugOK(slug),400,'Slug tidak valid');
  const row=await sql(env,latest+' AND slug=?',slug).first();
  guard(!row||own(s,row));
  if(path==='/revision'){
    const old=await sql(env,'SELECT * FROM revisions WHERE slug=? AND rev=?',slug,p.file).first();
    guard(old&&row);
    return {...present(old),revision:row.rev,history:(await sql(env,'SELECT rev FROM revisions WHERE slug=? ORDER BY rev',slug).all()).results.map(h=>h.rev)};
  }
  if(path==='/preview')return {html:preview(cleanArticle(p,await state(env,s,false),true))};
  guard((row?.rev||'')===(p.revision||''),409,'Revisi berubah. Muat ulang Studio.');
  const phase=({'/save':'draft','/submit':'review','/return':'draft','/approve':'approved','/release':'ready'})[path];
  guard(phase&&(!row||row.phase!=='ready'||path==='/return'&&s.role==='admin'));
  let content=row?.content;
  if(path==='/save'){
    guard(p.meta.slug===slug&&(!row||row.phase==='draft'));
    if(!row)guard((await env.DB.prepare('SELECT COUNT(DISTINCT slug) n FROM revisions').first()).n<100,409,'Batas artikel tercapai');
    const seed=await state(env,s,false);
    const existing=seed.rows.find(r=>r.meta.slug===slug);
    guard(!existing||p.original===slug&&existing.meta.datePublished===p.meta.datePublished);
    const source=await hash(JSON.stringify(existing||null));
    content=JSON.stringify({...cleanArticle(p,seed),source});
  }else{
    guard(row);
    if(path==='/submit'){
      guard(row.phase==='draft');
      const seed=await state(env,s,false);
      const saved=JSON.parse(content);
      guard(saved.source===await hash(JSON.stringify(seed.rows.find(r=>r.meta.slug===slug)||null)),409,'Sumber berubah. Tinjau lalu simpan ulang.');
      cleanArticle(saved,seed,true);
    }else if(path==='/return')guard(s.role!=='writer'&&['review','approved','ready'].includes(row.phase));
    else if(path==='/approve'){
      guard(s.role!=='writer'&&row.phase==='review'&&p.confirm===true);
      guard(!await sql(env,"SELECT 1 FROM revisions WHERE slug=? AND actor=? AND action='/save'",slug,s.uid).first(),403,'Persetujuan memerlukan redaktur lain.');
    }else guard(s.role==='admin'&&row.phase==='approved'&&p.confirm===true);
  }
  const rev=Math.max(Date.now(),Number(row?.rev.slice(0,13)||0)+1)+'-'+crypto.randomUUID();
  const result=await sql(env,'INSERT OR IGNORE INTO revisions VALUES(?,?,?,?,?,?,?,?) RETURNING rev',
    slug,rev,row?.rev||'',row?.owner||s.uid,s.uid,phase,content,path).first();
  guard(result,409,'Konflik revisi');
  return {revision:rev,phase};
}
async function bytes(req,max){
  guard(req.body&&Number(req.headers.get('content-length')||0)<=max,413);
  const reader=req.body.getReader(),buf=new Uint8Array(max);
  let n=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done)return buf.slice(0,n);
    guard(n+value.length<=max,413,'Berkas terlalu besar');
    buf.set(value,n);n+=value.length;
  }
}
async function route(req,env){
  const url=new URL(req.url),path=url.pathname;
  const s=await authenticate(req,env,path);
  if(s instanceof Response)return s;
  if(req.method==='GET'){
    if(path==='/state')return Response.json(await state(env,s,true));
    if(path.startsWith('/assets/insights/cms-')){
      const img=await sql(env,'SELECT owner,bytes FROM media WHERE path=?',path.slice(1)).first();
      if(img){guard(own(s,img));return new Response(new Uint8Array(img.bytes),{headers:{'Content-Type':'image/webp'}});}
    }
    guard(/^\/(?:studio\.(js|css)|photo\.js|editorial\.css|assets\/[\w/-]+\.(?:webp|woff2))?$/.test(path),404);
    const response=await asset(env,path==='/'?'studio.view':path.slice(1));
    if(path!=='/')return response;
    return new Response(response.body,{headers:{'Content-Type':'text/html; charset=utf-8'}});
  }
  if(path==='/photo'){
    guard(s.role==='admin');
    guard(req.headers.get('content-type')==='application/octet-stream',415);
    const body=await bytes(req,1024*1024);
    guard(body.length>=30,400,'Foto tidak lengkap');
    const end=new DataView(body.buffer).getUint32(4,true)+8;
    guard(end<=body.length&&end<=524288&&body.length-end<=524288,413,'Periksa ukuran foto');
    const parts=[body.slice(0,end)];
    if(end<body.length)parts.push(body.slice(end));
    const widths=parts.map(webp);
    guard(widths[0]>640?widths[1]===640:parts.length===1,400,'Periksa versi 640 px');
    const height=b=>new DataView(b.buffer).getUint16(28,true)&16383;
    if(parts.length===2)guard(Math.round(height(parts[0])*640/widths[0])===height(parts[1]),400,'Rasio foto berbeda');
    const base='assets/insights/cms-edit-'+crypto.randomUUID();
    const files=parts.map((part,i)=>({path:base+'-'+widths[i]+'w.webp',size:part.length}));
    const args=parts.flatMap((part,i)=>[files[i].path,s.uid,part.buffer]);
    // Both sizes must fit before either is inserted.
    const insert='INSERT INTO media(path,owner,bytes) SELECT * FROM (VALUES '+
      parts.map(()=>'(?,?,?)').join(',')+') WHERE (SELECT COUNT(*) FROM media)<=?';
    const stored=await sql(env,insert,...args,300-parts.length).run();
    guard((stored.meta?.changes??stored.changes)===parts.length,409,'Kapasitas media penuh');
    return Response.json({files});
  }
  if(path==='/upload'){
    guard(req.headers.get('content-type')==='image/webp',415);
    const body=await bytes(req,512*1024);
    const name=url.searchParams.get('name');
    guard(slugOK(name),400);
    const file='assets/insights/cms-'+name+'-'+webp(body)+'w.webp';
    const seed=await state(env,s,false);
    guard(!seed.media.some(m=>m.path===file),409,'Nama sudah digunakan');
    const added=await sql(env,'INSERT OR IGNORE INTO media SELECT ?,?,? WHERE (SELECT count(*) FROM media)<300 RETURNING path',file,s.uid,body.buffer).first();
    guard(added,409,'Nama sudah digunakan atau kapasitas penuh');
    return Response.json(added);
  }
  guard(req.headers.get('content-type')==='application/json',415);
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bytes(req,128*1024)));
  if(path==='/review'){
    guard(['editor','admin'].includes(s.role));
    guard(typeof data.code==='string',400);
    const old=await sql(env,"SELECT version,content FROM records WHERE kind='science' AND slug=?",data.code).first();
    const history=old?JSON.parse(old.content):[];
    const row=nextReview(data,history);
    guard(history.length<50,409,'Batas simulasi tercapai');
    const result=await sql(env,"INSERT INTO records VALUES('science',?,?,?) ON CONFLICT(kind,slug) DO UPDATE SET version=excluded.version, content=excluded.content WHERE version=? RETURNING version",
      row.code,crypto.randomUUID(),JSON.stringify([...history,row]),old?.version||'').first();
    guard(result,409,'Muat ulang untuk melihat revisi terbaru');
    return Response.json(row);
  }
  if(path==='/record'||path==='/publication')return Response.json(await record(env,s,{...data,kind:path==='/publication'?'publications':data.kind},await state(env,s,false)));
  if(path==='/package'){
    guard(s.role==='admin'&&env.SIGNING_KEY,403,'Perlu Super Admin dan kunci penandatanganan server.');
    const row=await sql(env,latest+" AND rev=? AND phase='ready'",data.revision).first();
    guard(row);
    const seed=await state(env,s,false);
    const saved=JSON.parse(row.content);
    guard(saved.source===await hash(JSON.stringify(seed.rows.find(r=>r.meta.slug===row.slug)||null)),409,'Artikel publik sudah berubah. Buka siklus baru.');
    const item=cleanArticle(saved,seed,true);
    const images={};
    const paths=new Set([item.meta.coverImage,...item.meta.gallery.map(g=>g.image)]);
    for(const p of [...paths])if(/-\d+w\.webp$/.test(p)&&Number(p.match(/-(\d+)w\.webp$/)[1])>640)paths.add(p.replace(/-\d+w\.webp$/,'-640w.webp'));
    let total=0;
    for(const path of paths){
      const img=await sql(env,'SELECT bytes FROM media WHERE path=?',path).first();
      if(!img)continue;
      const b=new Uint8Array(img.bytes);
      total+=b.length;guard(total<=2097152,413,'Paket foto melebihi 2 MiB');
      let raw='';
      for(let i=0;i<b.length;i+=8192)raw+=String.fromCharCode(...b.subarray(i,i+8192));
      images[path]=btoa(raw);
    }
    const payload=JSON.stringify({base:seed.base,revision:row.rev,item,images,expires:Date.now()+900000});
    const key=await crypto.subtle.importKey('jwk',JSON.parse(env.SIGNING_KEY),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(payload));
    return Response.json({payload,signature:btoa(String.fromCharCode(...new Uint8Array(sig)))});
  }
  return Response.json(await workflow(env,s,path,data));
}
export default {
  async fetch(req,env){
    let result;
    try{result=await route(req,env);}
    catch(e){
      const known=[400,401,403,404,405,409,413,415,429,503].includes(e.status);
      result=Response.json({error:known?e.message:'Permintaan gagal. Periksa data atau ketersediaan layanan.'},{status:known?e.status:400});
    }
    const res=new Response(result.body,result);
    res.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
    res.headers.set('Cache-Control','no-store');
    res.headers.set('Referrer-Policy','no-referrer');
    res.headers.set('X-Content-Type-Options','nosniff');
    res.headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob:; connect-src 'self'; frame-src 'self' about:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    return res;
  }
};
