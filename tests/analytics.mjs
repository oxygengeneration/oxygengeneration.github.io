// Chrome DevTools intercepts every request. No external network or production events.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, readdirSync, existsSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {once} from 'node:events';

const site='https://oxygengeneration.github.io';
const mid='G-R4G7B06SKD';
const tagURL='https://www.googletagmanager.com/gtag/js?id='+mid;
const pages=['index.html','about.html','hub.html','ai-assistant.html','privacy.html','404.html','insights.html','research.html','topik.html',
  ...readdirSync('insights').filter(f=>f.endsWith('.html')).map(f=>'insights/'+f)];
for(const path of pages)assert.equal(readFileSync(path,'utf8').match(/src="(?:\.\.\/|\/)?analytics\.js"/g)?.length,1,path);
for(const dir of ['preview-activities','preview-insights']){
  if(existsSync(dir))for(const f of readdirSync(dir).filter(f=>f.endsWith('.html')))
    assert(!readFileSync(join(dir,f),'utf8').includes('analytics.js'));
}
const profile=mkdtempSync(join(tmpdir(),'oxygen-consent-'));
const browser=spawn(process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run',
  '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--hide-scrollbars','about:blank'
],{stdio:'ignore'});
const errors=[], tags=[], frames=[];
let ws,sequence=0;
const queue=new Map();
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++sequence;
    queue.set(id,{resolve,reject});
    ws.send(JSON.stringify({id,method,params}));
  });
}
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',
  svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2',txt:'text/plain'};
async function intercept({requestId,request}){
  const {origin,pathname}=new URL(request.url);
  let body,type;
  if(request.url===tagURL){
    tags.push(request);
    body=Buffer.from("document.cookie='_ga=mock;path=/;Secure'; document.cookie='_ga_R4G7B06SKD=mock;path=/;Secure;Domain=oxygengeneration.github.io';");
    type=mime.js;
  }else if([site,'http://127.0.0.1:5514'].includes(origin)){
    let file=pathname.slice(1)||'index.html';
    if(file==='analytics-frame.html')frames.push(request);
    if(['admin/index.html','drafts/test.html','studio.html'].includes(file)){
      body=Buffer.from('<!doctype html><script defer src="/analytics.js"></script>');
      type=mime.html;
    }else if(/^[\w/-]+\.[a-z0-9]+$/.test(file)&&existsSync(file)){
      body=readFileSync(file);
      type=mime[file.split('.').pop()]||'application/octet-stream';
    }else if(file==='favicon.ico'){
      body=Buffer.alloc(0);type='image/x-icon';
    }
  }
  if(!body){
    errors.push('Unexpected request '+origin+pathname);
    return command('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});
  }
  return command('Fetch.fulfillRequest',{requestId,responseCode:200,
    responseHeaders:[{name:'Content-Type',value:type},{name:'Cache-Control',value:'no-store'}],body:body.toString('base64')});
}
async function run(expression){
  const r=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
  return r.result.value;
}
async function until(expr){
  for(let i=0;i<100;i++){
    if(await run(expr))return;
    await delay(50);
  }
  throw Error('Timeout '+expr);
}
async function go(path,origin=site){
  await command('Page.navigate',{url:origin+path});
  await until('location.origin+location.pathname==='+JSON.stringify(origin+path.split('?')[0])+' && document.readyState==="complete"');
  await delay(180);
}
const click=sel=>run('document.querySelector('+JSON.stringify(sel)+').click()');
const consent='#oxygen-consent';
const settings='.oxygen-cookie-settings';
const accept=consent+' [value=yes]',deny=consent+' [value=no]';
const layer="document.querySelector('iframe[src=\"/analytics-frame.html\"]')?.contentWindow.dataLayer";
const ready=()=>until(layer+'?.some(c=>c[1]==="page_view")');
const events=async()=>await run(layer+'.filter(c=>c[0]==="event").map(c=>c[1])');
async function inspect(){
  const commands=await run(layer+'.map(c=>Array.from(c))');
  const config=commands.filter(c=>c[0]==='config');
  assert.equal(config.length,1);
  assert.equal(config[0][1],mid);
  const defaults=commands.find(c=>c[0]==='set');
  assert.equal(defaults[1].send_page_view,false);
  assert.equal(defaults[1].page_location,config[0][2].page_location);
  assert(commands.indexOf(defaults)<commands.findIndex(c=>c[0]==='js'));
  for(const key of ['send_page_view','allow_google_signals','allow_ad_personalization_signals'])assert.equal(config[0][2][key],false);
  assert.deepEqual(commands.slice(0,2).map(c=>c[2].analytics_storage),['denied','granted']);
  for(const c of commands.slice(0,2))for(const k of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(c[2][k],'denied');
  assert(!JSON.stringify(commands).includes('private-test'));
  for(const [kind,,fields] of commands)if(['config','event'].includes(kind)){
    assert.equal(fields.page_referrer,'');
    assert.equal(new URL(fields.page_location).origin,site);
  }
  assert.equal((await events()).filter(e=>e==='page_view').length,1);
}
try {
  const portFile=join(profile,'DevToolsActivePort');
  for(let i=0;i<100&&!existsSync(portFile);i++)await delay(100);
  const port=readFileSync(portFile,'utf8').split(/\r?\n/)[0];
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(resolve=>ws.onopen=resolve);
  ws.onmessage=({data})=>{
    const {id,method,params,result,error}=JSON.parse(data);
    if(id){
      const job=queue.get(id);
      queue.delete(id);
      if(error)job.reject(Error(error.message));else job.resolve(result);
    }else if(method==='Fetch.requestPaused')intercept(params).catch(e=>{
      // Chrome can discard a pending image as its document navigates away.
      if (e.message!=='Invalid InterceptionId.' || params.resourceType!=='Image') errors.push(params.resourceType+' '+e.message);
    });
    else if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||'Exception');
    else if(method==='Runtime.consoleAPICalled'&&params.type==='error')errors.push('console.error');
    else if(method==='Log.entryAdded'&&params.entry.level==='error')errors.push(params.entry.text);
  };
  for(const domain of ['Page','Runtime','Log','Fetch'])await command(domain+'.enable');
  for(const width of [1440,390,360]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    await go('/?q=private-test');
    await until("document.querySelector('.oxy-ai-launch')");
    for(let n=0;n<2;n++){
      assert(await run("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#oxygen-consent').offsetWidth>0 && document.querySelector('#oxygen-consent').getBoundingClientRect().right<=innerWidth"));
      await click('.theme-toggle');
    }
    await click('.oxy-ai-launch');
    assert(await run("!document.querySelector('#oxygen-consent').offsetWidth"));
    await click('.oxy-ai-close');
  }
  assert.equal(tags.length+frames.length,0);
  await click('.cookie-close');
  assert(await run("!localStorage.getItem('oxygen-analytics-v1')"));
  await click(settings);
  await click(deny);
  await go('/privacy.html');
  assert(await run("document.querySelector('#oxygen-consent').hidden"));
  assert.equal(tags.length+frames.length,0);
  await click(settings);await click(accept);await ready();await inspect();
  assert.equal(tags.length,1);
  await click(settings);await click(accept);
  assert.deepEqual(await events(),['page_view']);
  // A separate same-origin browsing context triggers native storage events.
  await run("const sibling=document.body.appendChild(document.createElement('iframe')); sibling.contentWindow.localStorage.setItem('oxygen-analytics-v1','no')");
  await until("!document.querySelector('iframe[src]') && !document.cookie.includes('_ga')");
  await run("sibling.contentWindow.localStorage.setItem('oxygen-analytics-v1','yes');sibling.remove()");
  await until(layer+"?.some(c=>c[0]==='config') && document.cookie.includes('_ga')");
  assert.deepEqual(await events(),[]);
  await click(settings);await click(deny);
  assert(await run("!document.cookie.includes('_ga') && !document.querySelector('iframe')"));
  await click('.theme-toggle');
  await go('/');
  assert.equal(tags.length,2);
  await click(settings);await click(accept);await ready();
  await click('.theme-toggle');
  await click('.oxy-ai-launch');
  await run("document.querySelector('#oxy-ai-question').value='private-test@example.invalid';document.querySelector('.oxy-ai-form').requestSubmit()");
  await click('.oxy-ai-close');
  await click('.activity-card');
  await run("document.querySelector('#gallery-dialog').close()");
  // Prevent test navigation only after the site's delegated listener runs.
  await run("window.addEventListener('click',e=>e.preventDefault());");
  for(const section of ['contact','partnership'])await click('a[href*="section='+section+'"]');
  await inspect();
  assert.deepEqual(await events(),['page_view','theme_change','ai_chat_open','ai_message_sent','gallery_open','consultation_click','partnership_click']);
  for(const path of pages){
    const before=tags.length;
    await go('/'+path+'?q=private-test&email=private-test#private-test');
    await ready();await inspect();
    assert.equal(tags.length,before+1);
    if(path.startsWith('insights/')){
      await run("Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{}})");
      await click('#share');
      assert.deepEqual(await events(),['page_view','article_view','article_share']);
    }
  }
  for(const [route,name] of [['programs&item=lab','program_view'],['services&item=training','service_view'],['search&q=private-test',''],['publications&item=checklist','publication_download']]){
    await go('/hub.html?section='+route+'&topic=private-test');
    await ready();
    if(name==='publication_download'){
      await until("!!document.querySelector('.detail a[href*=checklist-aksi]')");
      await run("window.addEventListener('click',e=>e.preventDefault())");
      await click('.detail a[href*=checklist-aksi]');
    }
    await inspect();
    assert.deepEqual(await events(),name?['page_view',name]:['page_view']);
  }
  const total=tags.length;
  for(const path of ['/admin/index.html','/studio.html','/drafts/test.html','/?preview=1','/hub.html?section=admin'])await go(path);
  await go('/index.html','http://127.0.0.1:5514');
  assert.equal(tags.length,total);
  assert.equal(frames.length,total);
  assert([...tags,...frames].every(r=>!r.headers.Referer));
  assert.deepEqual(errors,[]);
  console.log('OK: '+pages.length+' halaman, 11 event, consent, sanitasi, pengecualian, tanpa galat konsol.');
}finally{
  ws?.close();
  const exit=browser.exitCode===null?once(browser,'exit'):Promise.resolve();
  browser.kill();
  await exit;
  rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250});
}
