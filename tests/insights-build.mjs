import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync, copyFileSync, rmSync, readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve, join, dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {markdown} from '../tools/markdown.mjs';

const dir=mkdtempSync(join(tmpdir(),'oxygen-insights-'));
const build=()=>spawnSync(process.execPath,[resolve('tools/build-insights.mjs')],{cwd:dir,encoding:'utf8'});
const read=p=>readFileSync(join(dir,p),'utf8');
function success(){
  const result=build();
  assert.equal(result.status,0,result.stderr);
}
try {
  for(const f of ['sitemap.xml','data/content.json','resources/checklist-aksi.txt','assets/services/water-river.webp',
    'assets/services/climate-wind.webp','assets/insights/water-river-640w.webp',
    'assets/insights/climate-wind-640w.webp','assets/programs/academy-main.webp']) {
    mkdirSync(dirname(join(dir,f)),{recursive:true});
    copyFileSync(f,join(dir,f));
  }
  mkdirSync(join(dir,'articles'));
  const file=join(dir,'articles/test.md');
  const sample=readFileSync('examples/membaca-aliran-air.md','utf8').replaceAll('\r','');
  const a=JSON.parse(sample.split('---\n')[1]);
  Object.assign(a,{slug:'test',status:'draft',title:'TEST <script> & template',author:'TEST',bio:'TEST',
    datePublished:'2025-01-01',dateModified:'2025-01-01'});
  const save=()=>writeFileSync(file,'---\n'+JSON.stringify(a)+'\n---\n## Judul\n\n<script>unsafe()</script>');
  success();
  save();
  assert.notEqual(build().status,0);
  for(const name of ['data/articles.json','feed.xml','sitemap.xml','insights.html']) assert(!read(name).includes('unsafe()'));
  assert(!existsSync(join(dir,'insights/test.html')));
  a.status='published';
  a.confidential=true;
  save();
  assert.match(build().stderr,/Naskah rahasia/);
  assert.equal(read('data/articles.json').trim(),'[]');
  delete a.confidential;
  const originalTemplate=a.template;
  a.template='research';
  save();
  assert.match(build().stderr,/riset belum ditinjau/);
  a.template=originalTemplate;
  a.confidential=false;
  save();
  success();
  const detail=read('insights/test.html');
  assert(detail.includes('rel="canonical"') && detail.includes('og:image') && !detail.includes('<script>unsafe'));
  const schema=JSON.parse(detail.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema.headline,a.title);
  assert.equal(schema.url,schema.mainEntityOfPage);
  assert(detail.includes('property="og:image:alt"') && detail.includes('property="article:published_time"'));
  assert.equal(schema['@type'],'Article');
  assert.equal(schema.mainEntityOfPage,'https://oxygengeneration.github.io/insights/test.html');
  assert(detail.includes('property="og:url" content="'+schema.mainEntityOfPage+'"'));
  assert.equal(JSON.parse(read('data/articles.json'))[0].path,'insights/test.html');
  for (const f of ['feed.xml','sitemap.xml','insights.html']) assert(read(f).includes('insights/test.html'));
  const sitemap=read('sitemap.xml');
  success();
  assert.equal(read('sitemap.xml'),sitemap);
  a.coverImage='../private.png';
  save();
  assert.notEqual(build().status,0);
  unlinkSync(file);
  success();
  assert(!existsSync(join(dir,'insights/test.html')));
  assert(!read('feed.xml').includes('insights/test.html'));
  assert.throws(()=>markdown('### H3',''));
  assert.throws(()=>markdown('## Test\n\n| a | b |\n| --- | --- |\n| c |',''));
  assert.throws(()=>markdown('## Test\n\n::video ../unsafe.mp4 track.vtt title',''));
  assert(markdown('## Test\n\n::chart {"title":"Test","source":"Fixture","values":{"A":1}}','').html.includes('<meter'));
  console.log('OK: validasi, privasi, sanitasi, JSON-LD, RSS, sitemap, penghapusan keluaran lama');
} finally {
  rmSync(dir,{recursive:true,force:true});
}

for (const folder of ['.','insights','preview-insights','preview-activities']) {
  if(!existsSync(folder)) continue;
  for(const file of readdirSync(folder).filter(x=>folder==='.' ? x==='insights.html' : x.endsWith('.html') && x!=='capture.html')) {
    const body=readFileSync(join(folder,file),'utf8');
    const links=[...body.matchAll(/<article class="story-card[^"]*"[^>]*data-slug="([^"]+)">\s*<a class="story-link" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length,(body.match(/<article class="story-card[^"]*"[^>]*data-slug=/g)||[]).length);
    for(const [,slug,link,contents] of links) {
      assert.equal(resolve(folder,link),resolve(folder==='.'?'insights':folder,slug+'.html'));
      assert(contents.includes('<img ') && contents.includes('<h3>') && contents.includes('Baca selengkapnya'));
      assert(!contents.includes('target='));
    }
    if(folder.startsWith('preview-')) assert(body.includes('noindex,nofollow') && !body.includes('application/ld+json'));
    for(const [,value] of body.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if(value.startsWith('#')) assert(body.includes('id="'+value.slice(1)+'"'));
      else if(!/^(https:|mailto:)/.test(value)) assert(existsSync(resolve(folder,value.split('?')[0])),file+' '+value);
    }
  }
}
console.log('OK: tautan lokal artikel');
