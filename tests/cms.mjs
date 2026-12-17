import {fixture} from './cms-fixture.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {verifyBundle,stage} from '../cms/release.mjs';
import bridge from '../cms/actions/bridge.mjs';
const {db,env,pub,call,login}=await fixture();
async function test(status,...args){
  const res=await call(...args);
  const json=await res.json();
  assert.equal(res.status,status,args[0]+' '+res.status+' '+(json.error||''));
  return json;
}
await test(401,'/state');
await test(401,'/studio.js');
await test(401,'/save',{},{});
await login(99,403);
const writer=await login(3),editor=await login(2);
// Separate window for additional simulated logins.
db.exec('DELETE FROM limits');
const admin=await login(1),other=await login(4);
const seed=await test(200,'/state',writer);
assert.equal(seed.role,'writer');
const science={code:'MS-001',revision:0,step:'Pengajuan',note:'uji privat',meta:{title:'Konsep',authors:'Uji'}};
await test(403,'/review',writer,science);
await test(403,'/review',editor,science,{'X-Studio':'bad'});
await test(200,'/review',editor,science);
await test(400,'/review',admin,science);
assert.equal((await test(200,'/state',admin)).reviews[0].code,science.code);
assert.ok(!JSON.stringify(await test(200,'/state',writer)).includes('uji privat'));
db.exec('DELETE FROM limits');
const draft=structuredClone(seed.rows[0]);
draft.meta.slug='uji-redaksi';
draft.meta.title='Uji redaksi';
assert.match((await call('/state')).headers.get('X-Robots-Tag'),/noindex/);
for(const invalid of [{canonical:'https://example.org/'},{seoTitle:'x'.repeat(91)},{metaDescription:'x'.repeat(201)}])
  await test(400,'/save',writer,{...draft,meta:{...draft.meta,...invalid}});
draft.meta.seoTitle='Judul pencarian';
draft.meta.metaDescription='Deskripsi untuk pengujian';
draft.meta.canonical='https://oxygengeneration.github.io/insights/uji-redaksi.html';
const {slug}=draft.meta;
await test(403,'/save',writer,draft,{origin:'https://other.invalid'});
await test(403,'/save',writer,draft,{'X-Studio':'invalid'});
await test(415,'/save',writer,draft,{'Content-Type':'text/plain'});
await test(413,'/save',writer,{body:'x'.repeat(150000)});
await test(400,'/save',writer,{...draft,body:'<script>bad</script>'});
await test(400,'/save',writer,{...draft,meta:{...draft.meta,slug:'../bad'}});
await test(400,'/save',writer,{...draft,meta:{...draft.meta,references:[{url:'javascript:bad'}]}});
const headers={'Content-Type':'image/webp'};
const photoHeaders={'Content-Type':'application/octet-stream'};
for(const user of [writer,editor])await test(403,'/photo',user,Buffer.alloc(1),photoHeaders);
await test(400,'/photo',admin,Buffer.from('bad'),photoHeaders);
await test(400,'/upload?name=test',writer,Buffer.from('no'),headers);
const sample=readFileSync('assets/insights/climate-wind-640w.webp');
const start=sample.indexOf('VP8 ');
assert(start>0);
const photo=Buffer.concat([sample.subarray(0,12),sample.subarray(start,start+8+2*Math.ceil(sample.readUInt32LE(start+4)/2))]);
photo.writeUInt32LE(photo.length-8,4);
const copy=await test(200,'/photo',admin,photo,photoHeaders);
assert.equal(copy.files.length,1);
assert.equal((await call('/'+copy.files[0].path,writer)).status,403);
await test(400,'/photo',admin,Buffer.concat([photo,photo]),photoHeaders);
const {path}=await test(200,'/upload?name=test',writer,photo,headers);
assert.equal((await call('/'+path,other)).status,403);
assert.equal((await call('/'+path,editor)).status,200);
await test(409,'/upload?name=test',writer,photo,headers);
draft.meta.coverImage=path;
assert.match((await test(200,'/preview',writer,draft)).html,/<h1>/);
const first=await test(200,'/save',writer,draft);
await test(409,'/save',writer,draft);
assert.equal((await test(200,'/state',other)).local.length,0);
await test(403,'/revision',other,{slug,file:first.revision});
await test(403,'/save',other,{...draft,...first});
await test(200,'/revision',writer,{slug,file:first.revision});
const review=await test(200,'/submit',writer,{slug,...first});
await test(403,'/save',writer,{...draft,...review});
await test(403,'/approve',writer,{slug,...review,confirm:true,role:'admin'});
await test(403,'/approve',editor,{slug,...review});
await test(403,'/release',admin,{slug,...review,confirm:true});
const approved=await test(200,'/approve',editor,{slug,...review,confirm:true});
await test(403,'/release',editor,{slug,...approved,confirm:true});
await test(409,'/release',admin,{slug,...first,confirm:true});
const ready=await test(200,'/release',admin,{slug,...approved,confirm:true});
await test(403,'/package',editor,ready);
const signingKey=env.SIGNING_KEY;
delete env.SIGNING_KEY;
await test(200,'/state',admin);
await test(403,'/package',admin,ready);
env.SIGNING_KEY=signingKey;
const bundle=await test(200,'/package',admin,ready);
await assert.rejects(verifyBundle({...bundle,payload:bundle.payload+' '},pub));
const doc=await verifyBundle(bundle,pub);
// The optional adapter has no production route. Exercise it only with a local mock.
const dispatch=user=>bridge.fetch(new Request(env.ORIGIN+'/actions/dispatch',{
  method:'POST',headers:{cookie:user.cookie,origin:env.ORIGIN,'X-Studio':user.token,'Content-Type':'application/json'},
  body:JSON.stringify(ready)
}),env);
assert.equal((await dispatch(admin)).status,404);
db.exec(readFileSync('cms/actions/queue.sql.example','utf8'));
env.ACTIONS_REVIEW='enabled';
env.ACTIONS_DISPATCH_TOKEN=crypto.randomUUID();
env.ACTIONS_PICKUP_KEY=crypto.randomUUID()+crypto.randomUUID();
let ticket;
const realFetch=global.fetch;
try{
  global.fetch=async(url,options)=>{
    assert(url.endsWith('/oxygen-review.yml/dispatches'));
    const request=JSON.parse(options.body);
    assert.equal(request.ref,'main');
    assert.deepEqual(Object.keys(request.inputs),['ticket']);
    ticket=request.inputs.ticket;
    return new Response(null,{status:204});
  };
  assert.equal((await dispatch(editor)).status,403);
  assert.equal((await dispatch(admin)).status,202);
  assert.equal((await dispatch(admin)).status,409);
}finally{global.fetch=realFetch;}
const pickup=key=>bridge.fetch(new Request(env.ORIGIN+'/actions/pickup',{
  method:'POST',headers:{Authorization:'Bearer '+key,'X-Oxygen-Job':ticket}
}),env);
assert.equal((await pickup('invalid')).status,403);
const pulled=await pickup(env.ACTIONS_PICKUP_KEY);
assert.equal(pulled.status,200);
assert.equal((await verifyBundle(await pulled.json(),pub)).revision,doc.revision);
assert.equal((await pickup(env.ACTIONS_PICKUP_KEY)).status,410);
assert.equal(doc.item.meta.seoTitle,draft.meta.seoTitle);
assert.equal(doc.item.meta.title,draft.meta.title);
assert.match(stage(doc),/uji-redaksi/);
const back=await test(200,'/return',admin,{slug,...ready});
await test(403,'/package',admin,ready);
const changed=await test(200,'/save',editor,{...draft,...back});
const next=await test(200,'/submit',editor,{slug,...changed});
await test(403,'/approve',editor,{slug,...next,confirm:true});
for(const kind of ['categories','tags','agenda','programs','publications']){
  const data={kind,meta:{slug:'uji',title:'Contoh',date:'2026-12-16',category:'Template',summary:'Uji'}};
  await test(403,'/record',writer,data);
  const result=await test(200,'/record',editor,data);
  assert(result.version);
  await test(409,'/record',editor,data);
}
await test(200,'/logout',writer,{});
await test(401,'/state',writer);
db.exec("UPDATE sessions SET expires=0 WHERE uid='2'");
await test(401,'/state',editor);
env.ROLES='{"1":"admin"}';
await test(403,'/state',other);
// Keep the entire rate-limit test in one minute, even near a wall-clock boundary.
db.exec('DELETE FROM limits');
const clock=Date.now,now=clock();
try{
  Date.now=()=>now;
  for(let i=0;i<30;i++)assert.equal((await call('/state',admin)).status,200);
  assert.equal((await call('/state',admin)).status,429);
  Date.now=()=>now+60000;
  assert.equal((await call('/state',admin)).status,200);
}finally{Date.now=clock;}
db.close();
console.log('OK OAuth simulasi, ACL, sesi, CSRF, media, revisi, katalog, limit, persetujuan, tanda tangan dan build terisolasi');
