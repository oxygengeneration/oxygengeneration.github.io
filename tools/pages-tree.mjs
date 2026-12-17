// Susun pohon Git publik tanpa mengubah indeks, branch atau berkas kerja.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const temp = mkdtempSync(join(tmpdir(), 'oxygen-pages-'));
const git = (args, input) => execFileSync('git', args, {
  input, encoding:'utf8', env:{...process.env, GIT_INDEX_FILE:join(temp,'index')}
}).trimEnd();
try {
  const source = git(['rev-parse','development']);
  const read = path => git(['show', source+':'+path]);
  const files = read('tools/pages-files.txt').split(/\r?\n/);
  const entries = new Map(git(['ls-tree','-r',source]).split('\n').map(row=>[row.split('\t')[1],row]));
  const required = ['.nojekyll','index.html','404.html','sitemap.xml','robots.txt','feed.xml',
    'googlededab6a1f876714f.html','data/articles.json','data/content.json'];
  for (const path of required) assert(files.includes(path), path);
  assert.equal(files.length,new Set(files).size);
  const records = files.map(path=>{
    assert(/^(?:[\w.-]+|(?:assets|resources|insights|research|data)\/[\w./-]+)$/.test(path),path);
    assert(!/draft|studio|\.md$|\.mjs$|^\.(?!nojekyll$)/i.test(path),path);
    const row = entries.get(path);
    assert(row?.startsWith('100644 blob '),path);
    if(path.endsWith('.html')){
      for(const [,link] of read(path).matchAll(/\b(?:href|src)="([^"]+)"/g)){
        const url = new URL(link,'https://oxygengeneration.github.io/'+path);
        if(url.origin==='https://oxygengeneration.github.io')
          assert(files.includes(url.pathname.slice(1)||'index.html'),path+' → '+link);
      }
    }
    return row;
  });
  const workflow=entries.get('.github/workflows/oxygen-publish.yml');
  if(workflow){
    assert(workflow.startsWith('100644 blob '));
    records.push(workflow);
  }
  git(['read-tree','--empty']);
  git(['update-index','-z','--index-info'],records.join('\0')+'\0');
  console.log(git(['write-tree']));
} finally {
  rmSync(temp,{recursive:true,force:true});
}
