// Run from cms/ after the portable Wrangler dry run. No cloud bindings.
const {Miniflare,convertV4MiniflareOptions}=require(process.env.LOCALAPPDATA+'/OxyGenCMS-CLI/node_modules/miniflare');
const fs=require('node:fs'), assert=require('node:assert/strict');
const origin='https://studio.invalid';
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:"test",modules:true,scriptPath:process.env.LOCALAPPDATA+'/OxyGenCMS-CLI/dry-build/bridge.js',compatibilityDate:'2026-01-01',d1Databases:['DB'],
bindings:{ORIGIN:origin,CLIENT_ID:'test',CLIENT_SECRET:crypto.randomUUID(),ROLES:'{"1":"admin"}'},
serviceBindings:{ASSETS:async r=>new Response(fs.readFileSync('bundle'+new URL(r.url).pathname))},
outboundService:async r=>{if(r.url==='https://github.com/login/oauth/access_token')return Response.json({access_token:crypto.randomUUID(),scope:'',expires_in:28800});if(r.url==='https://api.github.com/user')return Response.json({id:1});return new Response('',{status:403})}}],d1Persist:false}));
(async()=>{const db=await mf.getD1Database('DB');for(const stmt of (fs.readFileSync('schema.sql','utf8')+fs.readFileSync('actions/publication.sql','utf8')).split(';'))if(stmt.trim())await db.prepare(stmt.trim()).run();
const call=(p,cookie='')=>mf.dispatchFetch(origin+p,{redirect:'manual',headers:{cookie,'cf-connecting-ip':'127.0.0.1'}});
assert.equal((await call('/actions/publish')).status,404);
const login=await call('/login');assert.equal(login.status,303);
const getCookie=r=>r.headers.get('set-cookie').split(';')[0];
const cb=await call('/callback?code=test&state='+new URL(login.headers.get('location')).searchParams.get('state'),getCookie(login));
assert.equal(cb.status,303);const cookie=getCookie(cb);
const state=await (await call('/state',cookie)).json();assert.equal(state.role,'admin');assert.equal(state.rows.length,5);
assert.equal((await call('/studio.js')).status,401);
assert.equal((await call('/studio.js',cookie)).status,200);
assert.equal((await call('/photo.js')).status,401);
assert.equal((await call('/photo.js',cookie)).status,200);
const frame=size=>{
  const sample=fs.readFileSync('bundle/assets/insights/pipet-laboratorium-'+size+'w.webp');
  const start=sample.indexOf('VP8 ');
  assert(start>0);
  const bytes=Buffer.concat([sample.subarray(0,12),sample.subarray(start,start+8+2*Math.ceil(sample.readUInt32LE(start+4)/2))]);
  bytes.writeUInt32LE(bytes.length-8,4);
  return bytes;
};
const photo=await mf.dispatchFetch(origin+'/photo',{method:'POST',headers:{cookie,origin,'X-Studio':state.token,'Content-Type':'application/octet-stream'},body:Buffer.concat([frame(1600),frame(640)])});
assert.equal(photo.status,200);
const files=(await photo.json()).files;
assert.equal(files.length,2);
for(const {path} of files){
  assert.equal((await call('/'+path)).status,401);
  assert.equal((await call('/'+path,cookie)).status,200);
}
assert.equal((await call('/seed.json',cookie)).status,404);
assert.equal((await call('/callback?code=test&state='+new URL(login.headers.get('location')).searchParams.get('state'),getCookie(login))).status,403);
console.log('PASS workerd + local D1 + mock OAuth + studio session');
})().finally(()=>mf.dispose());
