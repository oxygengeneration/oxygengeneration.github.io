import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {createServer} from 'node:http';


const dir=mkdtempSync(join(tmpdir(),'oxygen-editor-ui-'));
const files=new Set(readFileSync('tools/pages-files.txt','utf8').trim().split(/\s+/));
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!files.has(path)){res.writeHead(404);return res.end()}
  const mime={html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
  res.setHeader('Content-Type',mime[path.split('.').pop()]||'application/octet-stream');
  res.end(readFileSync(path));
});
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
  const root='http://127.0.0.1:'+server.address().port+'/';
  await command('Page.enable');
  await command('Network.enable');
  await command('Network.setCacheDisabled',{cacheDisabled:true});
  await command('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.metrics={lcp:0,shift:0};
    new PerformanceObserver(list=>metrics.lcp=list.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput){metrics.shift+=e.value;metrics.sources=e.sources.map(s=>[s.node?.className||s.node?.tagName,s.previousRect.y,s.currentRect.y])}}).observe({type:'layout-shift',buffered:true});
  `});
  for(const width of [390,1440]){
    await command('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    await command('Page.navigate',{url:root+'?screen='+width});
    await until("location.search==='?screen="+width+"'&&document.readyState==='complete'&&window.metrics?.lcp>0");
    await pause(1000);
    assert.equal(await run("performance.getEntriesByType('resource').filter(r=>r.name.includes('hero-main')).length"),1);
    assert.equal(await run("document.querySelector('.hero-visual img').currentSrc.split('/').pop()"),width===390?'hero-main-640w.webp':'hero-main-960w.webp');
    console.log(width,await run("[JSON.stringify(metrics),document.querySelector('.hero-visual img').currentSrc,performance.getEntriesByType('resource').filter(r=>r.name.includes('hero-main')).length]"));
    assert(await run("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.hero-visual img').naturalWidth>0"));
  }
  const titles=new Set(),descriptions=new Set();
  const paths=[...readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'));
  for(const url of paths.filter(u=>u.includes('?'))){
    await command('Page.navigate',{url:root+url.split('/').pop()});
    await until("document.querySelector('link[rel=canonical]')?.href==="+JSON.stringify(url));
    const [title,desc,heading,crumb]=await run(`[document.title,document.querySelector('meta[name=description]').content,document.querySelectorAll('h1').length,JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).breadcrumb]`);
    assert(title&&desc&&heading===1&&crumb.itemListElement.at(-1).item===url,url);
    assert(!titles.has(title)&&!descriptions.has(desc),'Duplikasi '+url);
    titles.add(title);descriptions.add(desc);
  }
  console.log('Judul dan deskripsi unik',titles.size,descriptions.size);
  assert.deepEqual(failures,[]);
}finally{
  ws?.close();
  server.close();
  const done=browser.exitCode===null?once(browser,'exit'):Promise.resolve();
  browser.kill();await done;
  rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250});
}
