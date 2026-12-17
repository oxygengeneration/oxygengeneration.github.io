import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {studio} from '../tools/studio.mjs';
import {writeFileSync} from 'node:fs';

const dir=mkdtempSync(join(tmpdir(),'oxygen-editor-ui-'));
const server=studio(join(dir,'drafts'));
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=spawn(process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless=new','--remote-debugging-port=0','--user-data-dir='+join(dir,'profile'),
  '--no-first-run','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','about:blank'
],{stdio:'ignore'});
let ws,seq=0;
const failures=[];
const queue=new Map();
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++seq;
    queue.set(id,{resolve,reject});
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function run(expression){
  const {result,exceptionDetails}=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(exceptionDetails)throw Error(exceptionDetails.exception.description);
  return result.value;
}
async function until(expr){
  for(let i=0;i<100;i++){
    if(await run(expr))return;
    await pause(60);
  }
  throw Error(expr+' '+await run("document.querySelector('#message')?.textContent"));
}
async function widths(){
  for(const width of [360,390,768,1024,1366,1440,1920]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    assert(await run('document.documentElement.scrollWidth<=document.documentElement.clientWidth'),'Overflow '+width+' '+await run("document.querySelector('h1').textContent"));
  }
}
try{
  const file=join(dir,'profile','DevToolsActivePort');
  for(let i=0;i<100&&!existsSync(file);i++)await pause(100);
  const port=readFileSync(file,'utf8').split(/\r?\n/)[0];
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(resolve=>ws.onopen=resolve);
  ws.onmessage=e=>{
    const {id,method,params,result,error}=JSON.parse(e.data);
    if(id){
      const job=queue.get(id);
      queue.delete(id);
      if(error)job.reject(Error(error.message));else job.resolve(result);
    }else if(method==='Runtime.exceptionThrown')failures.push(params.exceptionDetails.text);
  };
  await command('Runtime.enable');
  await command('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});
  await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await until("document.querySelectorAll('#list .row').length>0");
  for(const name of ['Artikel','Media','Publikasi','Panduan','Scientific Journals','Dashboard']){
    await run("location.hash='"+name.toLowerCase()+"'");
    await until("document.querySelector('h1').textContent==='"+(name==='Scientific Journals'?'Scientific Publications':name)+"'");
  }
  await run("document.querySelector('#reviewTab').click()");
  await widths();
  await run("document.documentElement.dataset.theme='dark'");
  if(process.env.SCIENCE_SHOT==='1'){
    await command('Emulation.setDeviceMetricsOverride',{width:1250,height:1030,deviceScaleFactor:1,mobile:false});
    await pause(300);
    writeFileSync('docs/v2.7-science.png',Buffer.from((await command('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }
  await run(`document.querySelector('#scienceNew').click();
    document.querySelector('#reviewCode').value='MS-001';
    document.querySelector('[data-ms=title]').value='Simulasi';
    document.querySelector('[data-ms=authors]').value='Uji';
    document.querySelector('#reviewNote').value='Uji';
    document.querySelector('#reviewSave').click()`);
  await until("document.querySelector('#scienceStats strong').textContent==='1'");
  await run("document.querySelector('#issueTab').click();document.querySelector('#reviewersTab').click();document.querySelector('nav button').click();document.documentElement.dataset.theme='light'");
  if(process.env.OXY_SHOTS==='1'){
    for(const width of [390,1440])for(const theme of ['light','dark']){
      await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await run("document.documentElement.dataset.theme='"+theme+"';document.fonts.ready.then(()=>true)");
      await pause(260);
      const shot=await command('Page.captureScreenshot',{format:'png'});
      writeFileSync('docs/v2.5-studio-'+width+'-'+theme+'.png',Buffer.from(shot.data,'base64'));
    }
    await run("document.documentElement.dataset.theme='light'");
  }
  await widths();
  await run("document.querySelector('#theme').click();document.querySelector('#list .row button').click()");
  await widths();
  await run(`document.querySelector('#seoPreview').open=true;
    const seo=document.querySelector('[name=seoTitle]');seo.value='Contoh SEO';seo.dispatchEvent(new Event('input'))`);
  await until("document.querySelector('#shareTitle').textContent==='Contoh SEO'&&document.querySelector('#seoHeading').textContent==='Contoh SEO'&&document.querySelector('[name=canonical]').value.endsWith('.html')");
  await widths();
  await run("document.querySelector('#preview').click()");
  await until("document.querySelector('iframe').contentDocument?.querySelector('h1')");
  await run("document.querySelector('#shade').click();document.querySelector('#size').click()");
  await until("document.querySelector('iframe').contentDocument?.documentElement?.dataset.theme==='dark'");
  await run("document.querySelector('#save').click()");
  await until("document.querySelector('#history').length===1");
  await run("document.querySelector('[name=title]').value='REVISI UJI';document.querySelector('#save').click()");
  await until("document.querySelector('#history').length===2");
  await run("document.querySelector('#history').selectedIndex=1;document.querySelector('#restore').click()");
  await until("document.querySelector('#fields [name=title]').value!=='REVISI UJI'");
  const count=await run("document.querySelector('#galleryRows').childElementCount");
  await run("document.querySelector('#addRef').click();document.querySelector('#addPhoto').click()");
  await until("document.querySelector('#tiles img').naturalWidth>0");
  await widths();
  await run("document.querySelector('#mediaType').value='used';document.querySelector('#mediaType').dispatchEvent(new Event('change'));[...document.querySelectorAll('#tiles .box button')].find(b=>b.textContent==='Tambah ke galeri').click()");
  assert.equal(await run("document.querySelector('#galleryRows').childElementCount"),count+1);
  assert(await run("document.querySelector('#refRows input[name=title]')!==null"));
  await run("document.querySelectorAll('nav button')[3].click();document.querySelector('#list button').click()");
  await widths();
  await run("document.querySelector('#pubApproval').click();document.querySelector('#record').requestSubmit()");
  await until("document.querySelector('#pubResult').textContent.includes('Ekspor siap')");
  if(process.env.OXY_SHOTS==='1'){
    await run('window.onbeforeunload=null');
    await command('Page.navigate',{url:'http://127.0.0.1:5514/index.html'});
    await until("location.port==='5514' && document.readyState==='complete' && document.querySelector('.oxy-ai-launch')");
    for(const width of [390,1440])for(const theme of ['light','dark']){
      await command('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
      if(await run("document.documentElement.dataset.theme!=='"+theme+"'"))await run("document.querySelector('.theme-toggle').click()");
      await until("document.documentElement.dataset.theme==='"+theme+"'");
      if(theme==='dark')await run("document.querySelector('.oxy-ai-launch').click()");
      await run("document.fonts.ready.then(()=>true)");
      await pause(650);
      assert(await run("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
      if(theme==='dark'&&width===390)assert(await run("parseFloat(getComputedStyle(document.querySelector('.oxy-ai-form input')).fontSize)>=16"));
      const shot=await command('Page.captureScreenshot',{format:'png'});
      writeFileSync('docs/v2.5-home-'+width+'-'+theme+'.png',Buffer.from(shot.data,'base64'));
      if(theme==='dark')await run("document.querySelector('.oxy-ai-close').click()");
    }
  }
  assert.deepEqual(failures,[]);
  console.log('OK Studio Chrome: tujuh lebar, dua tema, revisi, pratinjau, galeri, referensi, ekspor publikasi');
}finally{
  ws?.close();
  server.close();
  const done=browser.exitCode===null?once(browser,'exit'):Promise.resolve();
  browser.kill();await done;
  rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250});
}
