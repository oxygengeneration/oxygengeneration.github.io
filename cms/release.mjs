import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {slugOK,webp} from './content.mjs';
const remote='https://github.com/oxygengeneration/oxygengeneration.github.io.git';

export async function verifyBundle(bundle,publicKey){
  const key=await crypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const valid=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Buffer.from(bundle.signature,'base64'),new TextEncoder().encode(bundle.payload));
  assert(valid,'Tanda tangan tidak cocok');
  const doc=JSON.parse(bundle.payload);
  assert(doc.expires>Date.now()&&doc.expires<=Date.now()+900000,'Paket kedaluwarsa');
  assert(slugOK(doc.item.meta.slug)&&/^[a-f0-9]{40}$/.test(doc.base));
  return doc;
}

// Build from a committed snapshot. The normal path has no network or push.
export function stage(doc,publish=false){
  const cwd=mkdtempSync(join(tmpdir(),'oxygen-release-'));
  const run=(bin,...args)=>execFileSync(bin,args,{cwd,encoding:'utf8',maxBuffer:4e6}).trim();
  const git=(...args)=>run('git',...args);
  const source=realpathSync('.');
  const file=p=>join(cwd,p);
  const node=(...args)=>run(process.execPath,...args);
  try{
    git('clone','--quiet','--no-hardlinks','--branch','development',source,'.');
    git('merge-base','--is-ancestor',doc.base,'HEAD');
    for(const path of git('diff','--name-only',doc.base,'HEAD').split('\n').filter(Boolean))
      assert(/^(?:[A-Z0-9_.-]+\.md|articles\/[\w-]+\.md|assets\/insights\/cms-[\w-]+\.webp|insights\/[\w-]+\.html|insights\.html|data\/(articles|content)\.json|feed\.xml|sitemap\.xml|tools\/pages-files\.txt)$/.test(path),'Sinkronkan sumber Studio');
    const {meta,body}=doc.item;
    const manifest='tools/pages-files.txt';
    const files=new Set(readFileSync(file(manifest),'utf8').trim().split(/\r?\n/));
    const catalog=doc.item.catalog;
    const article=catalog?'data/content.json':'articles/'+meta.slug+'.md';
    if(!catalog&&git('diff','--name-only',doc.base,'HEAD','--',article)){
      const last=git('log','-1','--format=%s','--',article);
      const prefix='Publikasi artikel '+meta.slug+' ';
      if(publish==='prepare'&&last===prefix+doc.revision){
        // A prior atomic push succeeded but Pages verification timed out.
        assert.equal(node('tools/pages-tree.mjs'),git('rev-parse','origin/main^{tree}'));
        git('push','--atomic','origin','development:refs/oxygen/development','origin/main:refs/oxygen/main');
        return doc.expires;
      }
      assert(doc.previous&&last===prefix+doc.previous,'Konflik artikel');
    }
    const html='insights/'+meta.slug+'.html';
    for(const [path,encoded] of Object.entries(doc.images)){
      const match=/^assets\/insights\/cms-[a-z0-9-]+-(\d+)w\.webp$/.exec(path);
      assert(match);
      const bytes=Buffer.from(encoded,'base64');
      assert.equal(webp(bytes),Number(match[1]));
      if(files.has(path))assert(readFileSync(file(path)).equals(bytes));
      else writeFileSync(file(path),bytes,{flag:'wx'});
      files.add(path);
    }
    if(catalog){
      assert(['services','expertise','programs','agenda','portfolio','publications'].includes(catalog));
      assert(!Object.keys(doc.images).length&&meta.category!=='Artikel ilmiah');
      const kind=({agenda:'events',portfolio:'projects'})[catalog]||catalog;
      const list=JSON.parse(readFileSync(file(article),'utf8'));
      const existing=list.find(x=>x.kind===kind&&x.slug===meta.slug);
      const fields=['title','summary','body','category','date','author','topic','year','program','abstract','doi','sourceUrl','url'];
      const row=existing||{kind,slug:meta.slug};
      for(const key of fields)if(Object.hasOwn(meta,key)){
        assert(typeof meta[key]==='string'&&!/[<>]/.test(meta[key]));
        row[key]=meta[key];
      }
      if(kind==='publications'){
        assert(row.category!=='Artikel ilmiah');
        row.approved=true;
      }
      if(!existing)list.push(row);
      writeFileSync(file(article),JSON.stringify(list,null,2)+'\n');
    }else{
    files.add(html);
    writeFileSync(file(manifest),[...files].join('\n')+'\n');
    writeFileSync(file(article),'---\n'+JSON.stringify({...meta,status:'published',confidential:false},null,2)+'\n---\n'+body.trimEnd()+'\n');
    }
    node('tools/build-insights.mjs',...(catalog?['--catalog']:[]));
    node('tools/build-insights.mjs',catalog?'--check-catalog':'--check');
    const allowed=catalog?[article,'sitemap.xml']:[manifest,article,...[...files].filter(p=>/^insights\/[\w-]+\.html$/.test(p)),'insights.html','data/articles.json','feed.xml','sitemap.xml',...Object.keys(doc.images)];
    git('add','--',...allowed);
    const status=git('status','--porcelain');
    assert(!status.split('\n').some(line=>line&&(!allowed.some(f=>line.endsWith(' '+f))||line.includes('D '))),status);
    git('diff','--cached','--check');
    const report=git('diff','--cached','--stat');
    if(!report&&catalog&&publish==='prepare'){
      assert.equal(node('tools/pages-tree.mjs'),git('rev-parse','origin/main^{tree}'));
      git('push','--atomic','origin','development:refs/oxygen/development','origin/main:refs/oxygen/main');
      return doc.expires;
    }
    assert(report,'Tidak ada perubahan untuk dirilis');
    if(!publish)return report;
    assert(Date.now()<doc.expires);
    if(publish!=='prepare')git('remote','set-url','origin',remote);
    git('fetch','origin','main','development');
    assert.equal(git('rev-parse','origin/development'),git('rev-parse','HEAD'));
    assert.equal(git('rev-parse','origin/main'),execFileSync('git',['rev-parse','main'],{encoding:'utf8'}).trim());
    assert.equal(node('tools/pages-tree.mjs'),git('rev-parse','origin/main^{tree}'),'Konten publik tidak sinkron');
    git('commit','-m','Publikasi '+(catalog||'artikel')+' '+meta.slug+' '+doc.revision);
    const tree=node('tools/pages-tree.mjs');
    const changes=git('diff','--name-only','origin/main',tree).split('\n');
    assert(changes.every(p=>allowed.includes(p)&&files.has(p)));
    const main=git('commit-tree',tree,'-p','origin/main','-p','development','-m','Terbitkan '+meta.slug);
    assert(Date.now()<doc.expires);
    if(publish==='prepare'){
      git('push','--atomic','origin','development:refs/oxygen/development',main+':refs/oxygen/main');
      return doc.expires;
    }
    git('push','--atomic','origin','development:refs/heads/development',main+':refs/heads/main');
    return main;
  }finally{rmSync(cwd,{recursive:true,force:true,maxRetries:4});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [path,flag]=process.argv.slice(2);
  assert(path&&(!flag||flag==='--publish'||flag==='--prepare')&&process.env.OXYGEN_PUBLIC_KEY,'Tetapkan OXYGEN_PUBLIC_KEY ke lokasi kunci publik tepercaya dan berikan jalur paket.');
  assert(!realpathSync(path).toLowerCase().startsWith((resolve('.')+sep).toLowerCase()),'Simpan paket di luar proyek');
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  console.log(stage(await verifyBundle(read(path),read(process.env.OXYGEN_PUBLIC_KEY)),flag==='--prepare'?'prepare':flag==='--publish'));
}
