import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {researchPages} from '../tools/build-research.mjs';
const read=file=>readFileSync(file,'utf8');
const build=records=>researchPages(records,read('tools/research.view'));
const paper={slug:'uji',title:'Uji <script>',authors:['A & B'],keywords:['uji'],abstract:'</script>',date:'2024-01-01',topic:'Air',issue:'Uji 1',approved:true,status:'published',confidential:false};
for(const override of [{slug:'../test'},{approved:false},{confidential:true},{status:'draft'},{notes:'internal'},{doi:'invalid'},{pdf:'../paper.pdf'},{date:'2024-02-30'}])
  assert.throws(()=>build([{...paper,...override}]));
assert.throws(()=>build([paper,paper]));
const files=build([paper,{...paper,slug:'dua',date:'2025-01-01',issue:'Uji 2'}]);
assert.equal(files.size,3);
const detail=files.get('research/uji.html');
assert.ok(detail.includes('Uji &lt;script&gt;')&&detail.includes('A &amp; B'));
assert.equal(JSON.parse(detail.match(/application\/ld\+json">(.+?)<\/script>/)[1])['@type'],'ScholarlyArticle');
assert(!detail.includes('"@type":"Person"'));
assert(build([{...paper,verifiedAuthors:[true]}]).get('research/uji.html').includes('"@type":"Person"'));
const home=files.get('research.html');
assert.match(home,/id="current".*Uji 2/);
assert.match(home,/id="archives".*Uji 1/);
assert.match(home,/<option>2025<\/option><option>2024/);
assert.match(home,/disabled>Submit Manuscript/);
for(const id of ['home','about','current','archives','scope','board','author-guidelines','reviewer-guidelines','ethics','review','template','contact'])assert.ok(home.includes('href="#'+id+'"'));
const demo=build([]);
assert.equal(demo.size,4);
for(const [name,page] of demo)if(name.startsWith('research/')){
  assert.match(page,/noindex/);
  assert.doesNotMatch(page,/ScholarlyArticle|citation_title/);
  assert.equal(page.split('<details>').length,8);
}
assert.equal(home.includes('konsep-pirolisis'),false);
assert.equal(read('index.html').split('href="research.html"').length,4);
assert.match(build([]).get('research.html'),/Belum ada publikasi ilmiah/);
console.log('OK portal ilmiah, pemisahan data, metadata, edisi dan navigasi');
