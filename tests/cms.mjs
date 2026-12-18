import verification from '../cms/actions/verification.mjs';
import {fixture} from './cms-fixture.mjs';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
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
const realNow=Date.now;
try{
  Date.now=()=>doc.expires+1;
  await assert.rejects(verifyBundle(bundle,pub),/kedaluwarsa/);
}finally{Date.now=realNow;}
// The optional adapter has no production route. Exercise it only with a local mock.
const dispatch=(user,mode='dispatch')=>bridge.fetch(new Request(env.ORIGIN+'/actions/'+mode,{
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
const pickup=(key,mode='review')=>bridge.fetch(new Request(env.ORIGIN+'/actions/pickup',{
  method:'POST',headers:{Authorization:'Bearer '+key,'X-Oxygen-Job':ticket,'X-Oxygen-Run':'123','X-Oxygen-Mode':mode}
}),env);
assert.equal((await pickup('invalid')).status,403);
const pulled=await pickup(env.ACTIONS_PICKUP_KEY);
assert.equal(pulled.status,200);
assert.equal((await verifyBundle(await pulled.json(),pub)).revision,doc.revision);
assert.equal((await pickup(env.ACTIONS_PICKUP_KEY)).status,410);
assert.equal((await dispatch(admin,'publish')).status,404);
delete env.ACTIONS_REVIEW;
env.ACTIONS_PUBLISH='enabled';
assert.equal((await dispatch(admin,'publish')).status,404);
Object.assign(verification,{x:pub.x,y:pub.y});
delete env.ACTIONS_PICKUP_KEY;
db.exec('DELETE FROM limits');
try{
  global.fetch=async(url,options)=>{
    assert(url.endsWith('/oxygen-publish.yml/dispatches'));
    ticket=JSON.parse(options.body).inputs.ticket;
    return new Response(null,{status:204});
  };
  assert.equal((await dispatch(admin)).status,404);
  assert.equal((await dispatch(writer,'publish')).status,403);
  assert.equal((await dispatch(editor,'publish')).status,403);
  const dispatchOK=global.fetch;
  global.fetch=async()=>new Response(null,{status:401});
  assert.equal((await dispatch(admin,'publish')).status,502);
  assert.equal((await test(200,'/history',admin,{slug}))[0].state,'failed');
  global.fetch=dispatchOK;
  assert.equal((await dispatch(admin,'publish')).status,202);
  assert.equal((await dispatch(admin,'publish')).status,409);
  assert.equal((await pickup(env.ACTIONS_PICKUP_KEY)).status,403);
  assert.equal((await pickup('invalid','publish')).status,403);
  const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
  const jwk=await crypto.subtle.exportKey('jwk',pair.publicKey);
  global.fetch=async (url,options)=>{
    assert.equal(options.redirect,'manual');
    assert.equal(url,'https://token.actions.githubusercontent.com/.well-known/jwks');
    return Response.json({keys:[{...jwk,kid:'test'}]});
  };
  const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
  const repository='oxygengeneration/oxygengeneration.github.io',now=Math.floor(Date.now()/1000);
  const jwt=async overrides=>{
    const body=encode({alg:'RS256',kid:'test'})+'.'+encode({
      iss:'https://token.actions.githubusercontent.com',aud:'oxygen:'+ticket,
      repository,repository_visibility:'public',run_id:'123',event_name:'workflow_dispatch',
      ref:'refs/heads/main',workflow_ref:repository+'/.github/workflows/oxygen-publish.yml@refs/heads/main',
      nbf:now-5,iat:now,exp:now+300,...overrides});
    return body+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,Buffer.from(body))).toString('base64url');
  };
  for(const invalid of [{aud:'wrong'},{exp:now-1},{run_id:'124'},{ref:'refs/heads/development'},{event_name:'push'}])
    assert.equal((await pickup(await jwt(invalid),'publish')).status,403);
  const diagnostic=async token=>bridge.fetch(new Request(env.ORIGIN+'/actions/diagnostic',{
    method:'POST',headers:{Authorization:'Bearer '+token,'X-Oxygen-Run':'123','X-Oxygen-Mode':'verify'}
  }),env);
  assert.equal((await diagnostic(await jwt({aud:'oxygen:verify'}))).status,200);
  const proof=await jwt({});
  assert.equal((await diagnostic(proof)).status,403);
  const release=await pickup(proof,'publish');
  assert.equal((await verifyBundle(await release.json(),pub)).revision,doc.revision);
  assert.equal((await pickup(proof,'publish')).status,410);
}finally{global.fetch=realFetch;}
await test(403,'/history',writer,{slug});
global.fetch=async()=>Response.json({path:'.github/workflows/oxygen-publish.yml',head_branch:'main',event:'workflow_dispatch',display_title:'OxyGen '+ticket,status:'completed',conclusion:'success'});
try{
  const done=global.fetch;
  global.fetch=async()=>Response.json({path:'.github/workflows/oxygen-publish.yml',head_branch:'main',event:'workflow_dispatch',display_title:'OxyGen '+ticket,status:'in_progress',conclusion:null});
  assert.equal((await test(200,'/history',admin,{slug}))[0].state,'running');
  global.fetch=done;
  assert.equal((await test(200,'/history',admin,{slug}))[0].state,'published');
  assert.equal((await dispatch(admin,'publish')).status,409);
}finally{global.fetch=realFetch;}
assert.equal(doc.item.meta.seoTitle,draft.meta.seoTitle);
assert.equal(doc.item.meta.title,draft.meta.title);
assert.match(stage(doc),/uji-redaksi/);
// Test the runner in a disposable clone. No remote push or project refs.
const root=process.cwd(),sandbox=mkdtempSync(join(tmpdir(),'oxygen-runner-'));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
try{
  git('clone','--quiet','--no-hardlinks','--branch','development',root,sandbox);
  process.chdir(sandbox);
  git('branch','main','origin/main');
  process.env.GIT_AUTHOR_NAME=process.env.GIT_COMMITTER_NAME='Local test';
  process.env.GIT_AUTHOR_EMAIL=process.env.GIT_COMMITTER_EMAIL='test@example.invalid';
  assert.equal(stage(doc,'prepare'),doc.expires);
  assert.equal(git('rev-parse','refs/oxygen/main^'),git('rev-parse','main'));
  assert.equal(git('rev-parse','refs/oxygen/development^'),doc.base);
  git('merge','--ff-only','refs/oxygen/development');
  git('branch','-f','main','refs/oxygen/main');
  const head=git('rev-parse','HEAD');
  assert.equal(stage(doc,'prepare'),doc.expires);
  assert.equal(git('rev-parse','refs/oxygen/development'),head);
  const newer=structuredClone(doc);
  newer.previous=doc.revision;
  newer.revision='next';
  newer.item.body+='\n\nParagraf berikutnya.';
  assert.equal(stage(newer,'prepare'),doc.expires);
}finally{
  process.chdir(root);
  rmSync(sandbox,{recursive:true,force:true,maxRetries:4});
}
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
  if(kind==='programs'){
    const slug='programs:uji';
    const queued=await test(200,'/nominate',editor,{slug,version:result.version});
    await test(403,'/approve',editor,{slug,...queued,confirm:true});
    const accepted=await test(200,'/approve',admin,{slug,...queued,confirm:true});
    const ready=await test(200,'/release',admin,{slug,...accepted,confirm:true});
    await test(409,'/record',editor,{...data,version:result.version});
    const packet=await verifyBundle(await test(200,'/package',admin,ready),pub);
    assert.match(stage(packet),/data\/content.json/);
    assert.equal(packet.item.catalog,kind);
  }
  await test(409,'/record',editor,data);
}

db.exec('DELETE FROM limits');
await test(403,'/mode',editor,{mode:'solo',confirm:true});
await test(200,'/mode',admin,{mode:'solo',confirm:true});
const solo=structuredClone(draft);
Object.assign(solo.meta,{slug:'berita-uji',canonical:'https://oxygengeneration.github.io/insights/berita-uji.html',template:'news',category:'Berita OxyGen'});
const savedSolo=await test(200,'/save',admin,solo);
const direct={slug:solo.meta.slug,revision:savedSolo.revision,confirm:true};
await test(403,'/direct',editor,direct);
await test(403,'/direct',admin,{...direct,confirm:false});
await test(200,'/direct',admin,direct);
await test(200,'/mode',admin,{mode:'team',confirm:true});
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
