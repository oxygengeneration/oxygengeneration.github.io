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
    assert.equal(git('rev-parse','HEAD'),doc.base,'Sumber Studio kedaluwarsa. Sinkronkan dahulu.');
    const {meta,body}=doc.item;
    const manifest='tools/pages-files.txt';
    const files=new Set(readFileSync(file(manifest),'utf8').trim().split(/\r?\n/));
    const article='articles/'+meta.slug+'.md';
    const html='insights/'+meta.slug+'.html';
    for(const [path,encoded] of Object.entries(doc.images)){
      const match=/^assets\/insights\/cms-[a-z0-9-]+-(\d+)w\.webp$/.exec(path);
      assert(match);
      const bytes=Buffer.from(encoded,'base64');
      assert.equal(webp(bytes),Number(match[1]));
      writeFileSync(file(path),bytes,{flag:'wx'});
      files.add(path);
    }
    files.add(html);
    writeFileSync(file(manifest),[...files].join('\n')+'\n');
    writeFileSync(file(article),'---\n'+JSON.stringify({...meta,status:'published',confidential:false},null,2)+'\n---\n'+body.trimEnd()+'\n');
    node('tools/build-insights.mjs');
    node('tools/build-insights.mjs','--check');
    const allowed=[manifest,article,...[...files].filter(p=>/^insights\/[\w-]+\.html$/.test(p)),'insights.html','data/articles.json','feed.xml','sitemap.xml',...Object.keys(doc.images)];
    git('add','--',...allowed);
    const status=git('status','--porcelain');
    assert(!status.split('\n').some(line=>line&&(!allowed.some(f=>line.endsWith(' '+f))||line.includes('D '))),status);
    git('diff','--cached','--check');
    const report=git('diff','--cached','--stat');
    assert(report,'Tidak ada perubahan untuk dirilis');
    if(!publish)return report;
    assert(Date.now()<doc.expires);
    git('remote','set-url','origin',remote);
    git('fetch','origin','main','development');
    assert.equal(git('rev-parse','origin/development'),doc.base);
    assert.equal(git('rev-parse','origin/main'),execFileSync('git',['rev-parse','main'],{encoding:'utf8'}).trim());
    assert.equal(node('tools/pages-tree.mjs'),git('rev-parse','origin/main^{tree}'),'Konten publik tidak sinkron');
    git('commit','-m','Publikasi artikel '+meta.slug);
    const tree=node('tools/pages-tree.mjs');
    const changes=git('diff','--name-only','origin/main',tree).split('\n');
    assert(changes.every(p=>allowed.includes(p)&&files.has(p)));
    const main=git('commit-tree',tree,'-p','origin/main','-p','development','-m','Terbitkan '+meta.slug);
    assert(Date.now()<doc.expires);
    git('push','--atomic','origin','development:refs/heads/development',main+':refs/heads/main');
    return main;
  }finally{rmSync(cwd,{recursive:true,force:true,maxRetries:4});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [path,flag]=process.argv.slice(2);
  assert(path&&(!flag||flag==='--publish')&&process.env.OXYGEN_PUBLIC_KEY,'Tetapkan OXYGEN_PUBLIC_KEY ke lokasi kunci publik tepercaya dan berikan jalur paket.');
  assert(!realpathSync(path).toLowerCase().startsWith((resolve('.')+sep).toLowerCase()),'Simpan paket di luar proyek');
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  console.log(stage(await verifyBundle(read(path),read(process.env.OXYGEN_PUBLIC_KEY)),flag==='--publish'));
}
