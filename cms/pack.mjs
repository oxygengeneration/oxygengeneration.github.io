import {mkdirSync,readFileSync,writeFileSync,statSync,realpathSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {parseArticle,categories,programs} from '../tools/article.mjs';
import {formats,skeleton} from '../tools/templates.mjs';
import {types} from '../tools/publications.mjs';
import assert from 'node:assert/strict';

const read=p=>readFileSync(p,'utf8').replaceAll('\r','');
const files=read('tools/pages-files.txt').trim().split('\n');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const split=s=>{
  const [,meta,body]=/^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(s);
  return {meta:JSON.parse(meta),body};
};
const rows=git('ls-files','articles/*.md').split('\n').map(path=>{
  const raw=read(path);
  const item=parseArticle(raw,path.slice(9));
  assert(files.includes(item.path));
  return split(raw);
});
const media=files.filter(p=>/^assets\/[\w/-]+\.webp$/.test(p)).map(path=>({
  path,thumbnail:path,size:statSync(path).size,uses:rows.filter(r=>JSON.stringify(r).includes(path)).map(r=>r.meta.slug)
}));
const catalog=JSON.parse(read('data/content.json'));
const seed={rows,media,categories,programs,publicationTypes:types,
  publications:catalog.filter(p=>p.kind==='publications'&&p.approved===true),
  records:catalog.filter(p=>['programs','services','projects','expertise','events'].includes(p.kind)).map(p=>({...p,kind:({projects:'portfolio',events:'agenda'})[p.kind]||p.kind})),
  documents:files.filter(p=>/^resources\/[\w/-]+\.(pdf|txt)$/.test(p)),
  templates:Object.fromEntries(Object.keys(formats).map(k=>[k,split(skeleton(k,'baru'))])),
  base:git('rev-parse','development')};
function put(path,bytes){
  const dest='cms/bundle/'+path;
  mkdirSync(dirname(dest),{recursive:true});
  assert.equal(realpathSync(dirname(dest)),resolve(dirname(dest)));
  writeFileSync(dest,bytes);
}
put('seed.json',JSON.stringify(seed));
for(const file of ['studio.view','studio.js','studio.css','photo.js'])put(file,read('tools/'+file));
for(const file of ['editorial.css',...files.filter(p=>/^assets\/fonts\/[\w.-]+$/.test(p)),...media.map(m=>m.path)]){
  assert.equal(realpathSync(file),resolve(file));
  put(file,readFileSync(file));
}
console.log('Studio',rows.length,'artikel,',media.length,'WebP publik');
