import {createServer} from 'node:http';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,readFileSync,existsSync,rmSync,writeFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {fixture} from './cms-fixture.mjs';
const {login,call,db}=await fixture();
const admin=await login(1),writer=await login(3);
const seed=await (await call('/state',writer)).json();
const draft=structuredClone(seed.rows[0]);
draft.meta.slug='simulasi-studio';
draft.meta.title='Contoh alur tinjauan redaksi';
const saved=await (await call('/save',writer,draft)).json();
assert.equal((await call('/submit',writer,{slug:draft.meta.slug,revision:saved.revision})).status,200);
const check=crypto.randomUUID();
const server=createServer(async(req,res)=>{
  if(req.headers['x-test']!==check){res.writeHead(403);res.end();return;}
  const body=[];
  for await(const chunk of req)body.push(chunk);
  const bytes=Buffer.concat(body);
  const out=await call(req.url,admin,bytes.length?bytes:undefined,{'content-type':req.headers['content-type']||'','x-studio':req.headers['x-studio']||''});
  res.writeHead(out.status,Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const dir=mkdtempSync(join(tmpdir(),'oxy-cms-test-'));
const chrome=spawn(process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run',
  '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','about:blank'
],{stdio:'ignore'});
let ws,n=0;
const errors=[],queue=new Map();
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++n;queue.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
}
async function run(expression){
  const r=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  assert(!r.exceptionDetails,r.exceptionDetails?.exception.description);
  return r.result.value;
}
async function wait(test){
  for(let i=0;i<100;i++){if(await run(test))return;await pause(70);}
  throw Error(test+' '+await run("document.querySelector('#message')?.innerText+' '+document.querySelector('#photoNotice')?.innerText"));
}
try{
  const file=join(dir,'DevToolsActivePort');
  for(let i=0;i<100&&!existsSync(file);i++)await pause(80);
  const port=readFileSync(file,'utf8').split(/\r?\n/)[0];
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await once(ws,'open');
  ws.onmessage=e=>{
    const {id,result,error,method,params}=JSON.parse(e.data);
    if(id){
      const job=queue.get(id);queue.delete(id);
      if(error)job.reject(Error(error.message));else job.resolve(result);
    }else if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.text);
  };
  await command('Runtime.enable');await command('Network.enable');
  await command('Network.setExtraHTTPHeaders',{headers:{'x-test':check}});
  await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await wait("document.querySelectorAll('#list .row').length===6");
  for(const width of [360,390,768,1024,1366,1440,1920]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:width<600?860:950,deviceScaleFactor:1,mobile:false});
    for(const theme of ['light','dark']){
      await run("document.documentElement.dataset.theme='"+theme+"';document.fonts.ready.then(()=>true)");
      await pause(130);
      assert(await run('document.documentElement.scrollWidth<=document.documentElement.clientWidth'),String(width));
      if(process.env.OXY_SHOTS==='1'&&[390,1440].includes(width)){
        const shot=await command('Page.captureScreenshot',{format:'png'});
        writeFileSync('docs/v2.6-studio-'+width+'-'+theme+'.png',Buffer.from(shot.data,'base64'));
      }
    }
  }
  await run("document.querySelector('#list button').click();document.querySelector('#preview').click()");
  await wait("document.querySelector('iframe').contentDocument?.querySelector('h1')?.textContent.includes('Contoh')");
  await run("document.querySelector('#approve').click();document.querySelector('#workflow button:last-child').click()");
  await wait("document.querySelector('#workflow strong').textContent==='Disetujui'");
  await run("document.querySelector('#catalogTab').click();document.querySelector('#addRecord').click()");
  await run("const inputs=document.querySelectorAll('#recordFields input');inputs[0].value='contoh';inputs[1].value='Contoh';document.querySelector('#recordFields button').click();document.querySelector('#recordFields button:last-child').click()");
  await wait("document.querySelector('#records').innerText.includes('Contoh')");
  await run("show('Artikel');document.querySelectorAll('#list button')[2].click();document.querySelector('#editCover').click()");
  await wait("!document.querySelector('#photoApply').disabled");
  const original=await run('fields.coverImage.value');
  await run("$('#photoRatio').value='16/9';$('#photoRatio').dispatchEvent(new Event('input'));$('#photoWidth').value=800;$('#photoWidth').dispatchEvent(new Event('input'))");
  assert.deepEqual(await run("[$('#crop').width,$('#crop').height]"),[800,450]);
  for(const width of [1440,390]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    for(const theme of ['light','dark']){
      await run("document.documentElement.dataset.theme='"+theme+"'");
      await pause(100);
      assert(await run("$('#photoEditor').scrollWidth<=$('#photoEditor').clientWidth"));
      if(process.env.OXY_PHOTOS==='1'){
        const shot=await command('Page.captureScreenshot',{format:'png'});
        writeFileSync('docs/v2.7-foto-'+width+'-'+theme+'.png',Buffer.from(shot.data,'base64'));
      }
    }
  }
  await run("$('#photoApply').click()");
  await wait("!$('#photoEditor').open");
  assert.match(await run('fields.coverImage.value'),/cms-edit-.*-800w.webp$/);
  assert(await run("data.media.some(m=>m.path===fields.coverImage.value.replace('800w','640w'))"));
  assert(await run("data.media.some(m=>m.path==="+JSON.stringify(original)+")"));
  await run("$('#save').click()");
  await wait("!dirty");
  await run("const testGallery=addEntry('gallery',{image:fields.coverImage.value,alt:'Sebelumnya',credit:'Contoh',caption:'Uji'});testGallery.querySelector('button').click()");
  await wait("!$('#photoApply').disabled");
  await run("$('#photoSource').value='assets/insights/rangka-biru-640w.webp';$('#photoSource').dispatchEvent(new Event('change'))");
  await wait("!$('#photoApply').disabled && $('#crop').width===640");
  await run("$('#photoRatio').value='1/1';$('#photoRatio').dispatchEvent(new Event('input'));$('#scale').value='150';$('#scale').dispatchEvent(new Event('input'));$('#photoApply').click()");
  await wait("!$('#photoEditor').open");
  assert(await run("testGallery.querySelector('[name=image]').value.includes('cms-edit-') && !testGallery.querySelector('[name=credit]').value"));
  await run("dirty=false");
  await run("document.querySelector('#create').click();const block=document.querySelector('.live [contenteditable]');block.textContent='Sunting langsung';block.dispatchEvent(new Event('input'))");
  assert(await run("document.querySelector('[name=body]').value.includes('## Sunting langsung')"));
  await run("document.querySelector('#fields .actions.wide button:nth-child(2)').click()");
  assert(await run("!!document.querySelector('.live strong')"));
  await run(`dirty=false;data.canPublish=true;data.mode='solo';edit(data.rows.find(r=>r.meta.template==='field'));
    window.confirm=()=>true;window.sent=0;
    const actualRequest=request;
    request=async (path,payload)=>{
      if(path==='actions/publish'){window.sent++;return {message:'Antrean simulasi'};}
      return actualRequest(path,payload);
    };`);
  await call('/mode',admin,{mode:'solo',confirm:true});
  assert(await run("!$('#quickPublish').hidden"));
  await run("$('#quickPublish').click();$('#quickPublish').click()");
  await wait("window.sent===1&&current.phase==='ready'");
  assert(await run("$('#quickPublish').hidden&&window.sent===1"));
  await run(`(async()=>{
    const slug=current.meta.slug;
    const draft=await request('return',{slug,revision:current.revision});
    await request('submit',{slug,revision:draft.revision});
    await load();
    data.canPublish=true;
    edit(data.local.find(r=>r.meta.slug===slug));
  })()`);
  await wait("current.phase==='review'&&!$('#quickPublish').hidden");
  await run("window.confirm=()=>false;$('#quickPublish').click()");
  assert(await run("current.phase==='review'&&window.sent===1"));
  await run("window.confirm=()=>true;$('#quickPublish').click();$('#quickPublish').click()");
  await wait("window.sent===2&&current.phase==='ready'");
  await run(`data.canPublish=true;
    const previousRequest=request;
    window.releaseState='running';
    request=(path,payload)=>path==='history'?Promise.resolve([{state:window.releaseState,revision:current.revision,started:Date.now()}]):previousRequest(path,payload);
    fields.title.value='Perubahan setelah tayang';
    fields.title.dispatchEvent(new Event('input'));`);
  assert(await run("!$('#quickPublish').hidden&&$('#quickPublish').textContent==='Publikasikan perubahan'"));
  await run("$('#quickPublish').click()");
  await wait("!$('#quickPublish').disabled&&$('#feedback').textContent.includes('masih berjalan')");
  assert(await run("dirty&&window.sent===2&&current.phase==='ready'"));
  await run("window.releaseState='published';$('#quickPublish').click()");
  await wait("window.sent===3&&current.phase==='ready'&&!dirty");
  assert(await run("current.meta.title==='Perubahan setelah tayang'"));
  assert.deepEqual(errors,[]);
  console.log('OK Chrome V2.7, tujuh lebar, dua tema, pratinjau, tinjauan, katalog, editor visual, crop dan resize');
}finally{
  ws?.close();server.close();db.close();
  const done=chrome.exitCode===null?once(chrome,'exit'):Promise.resolve();
  chrome.kill();await done;
  rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250});
}
