'use strict';
const $=s=>document.querySelector(s);
const fields={}, frame=$('iframe');
let data, current, tab, dirty=false, previewHTML='', night=false;
function el(tag,text,cls){
  const n=document.createElement(tag);
  n.textContent=text??'';
  if(cls)n.className=cls;
  return n;
}
function button(label,action){
  const b=el('button',label);
  b.onclick=action;
  return b;
}
function say(text){
  $('#message').textContent=text;
  $('#feedback').textContent=text;
}
async function load(){
  const r=await fetch('/state');
  data=await r.json();
  if(!r.ok)throw Error(data.error);
}
function show(name){
  tab=name;
  $('#resume').hidden=!current||name==='Editor';
  say('');
  $('h1').textContent=name;
  for(const b of document.querySelectorAll('nav button')){
    if(b.textContent===name)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  }
  for(const [id,names] of Object.entries({stats:['Dashboard'],controls:['Dashboard','Artikel','Media','Publikasi'],
    list:['Dashboard','Artikel','Publikasi'],publication:['Publikasi'],library:['Media'],guide:['Panduan'],editor:['Editor']}))
    $('#'+id).hidden=!names.includes(name);
  $('#status').hidden=!['Dashboard','Artikel'].includes(name);
  $('#query').value='';
  $('#status').value='';
  if(!$('#editor').hidden)return;
  render();
}
async function request(action,payload){
  const r=await fetch('/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Studio':data.token},body:JSON.stringify(payload)});
  const result=await r.json();
  if(!r.ok)throw Error(result.error);
  return result;
}

function versions(row){
  $('#versions').hidden=!row?.history?.length;
  const history=$('#history');
  history.replaceChildren();
  if(!row?.history)return;
  for(const file of [...row.history].reverse()){
    const date=new Date(Number(file.slice(0,13))).toLocaleString('id-ID');
    history.add(new Option(date+(file===row.revision?' · terbaru':''),file));
  }
  $('#restore').onclick=async()=>{
    try{
      const old=await request('revision',{slug:row.meta.slug,file:history.value});
      if(edit(old)){
        changed();
        say('Revisi dimuat. Simpan sebagai revisi baru untuk mempertahankannya.');
      }
    }catch(err){say(err.message);}
  };
}

function addEntry(kind,value={}){
  const photo=kind==='gallery', parent=$(photo?'#galleryRows':'#refRows');
  const group=el('fieldset');
  group.append(el('legend',photo?'Foto':'Sumber'));
  const names=photo?{image:'Jalur WebP',alt:'Teks alternatif',caption:'Takarir',credit:'Kredit'}:
    {title:'Judul',url:'URL HTTPS',doi:'DOI'};
  if(photo){
    const img=el('img');
    img.alt='';img.loading='lazy';
    if(/^assets\/[\w/-]+\.webp$/.test(value.image))img.src='/'+value.image;
    group.append(img);
  }
  for(const [key,title] of Object.entries(names)){
    const label=el('label',title),input=el('input');
    input.name=key;
    input.value=value[key]||'';
    input.readOnly=key==='image';
    input.oninput=changed;
    label.append(input);
    group.append(label);
  }
  group.append(button('Hapus '+(photo?'foto':'sumber'),()=>{
    group.remove();changed();$(photo?'#addPhoto':'#addRef').focus();
  }));
  parent.append(group);
  return group;
}
function entries(selector){
  return Array.from($(selector).children,group=>Object.fromEntries(
    Array.from(group.querySelectorAll('input'),i=>[i.name,i.value.trim()]).filter(([,v])=>v)
  ));
}
$('#addRef').onclick=()=>{
  addEntry('references').querySelector('input').focus();
  changed();
};
$('#addPhoto').onclick=()=>{show('Media');$('#query').focus();};

let pubDirty=false;
function editPublication(p={}){
  if(pubDirty&&!confirm('Tinggalkan metadata publikasi yang belum diekspor?'))return;
  const form=$('#record');
  const names={title:'Judul',slug:'Slug permanen',category:'Jenis',topic:'Topik',year:'Tahun',program:'Program',
    author:'Penulis',summary:'Ringkasan',abstract:'Abstrak',body:'Keterangan',doi:'DOI',sourceUrl:'Sumber HTTPS',url:'Dokumen lokal'};
  const options={category:data.publicationTypes,url:data.documents};
  $('#pubFields').replaceChildren();
  form.hidden=false;
  pubDirty=false;
  $('#pubResult').textContent='';
  $('#pubApproval').checked=false;
  for(const [key,title] of Object.entries(names)){
    const label=el('label',title), multi=['summary','abstract','body'].includes(key);
    const input=el(options[key]?'select':multi?'textarea':'input');
    input.name=key;
    input.required=['slug','title','category','summary'].includes(key);
    if(input.required)label.append(' *');
    if(multi){label.className='wide';input.rows=3;}
    if(options[key]){
      input.add(new Option('Pilih '+title.toLowerCase(),''));
      for(const v of new Set([...options[key],p[key]].filter(Boolean)))input.add(new Option(v,v));
    }
    input.value=p[key]||'';
    if(key==='slug')input.readOnly=!!p.slug;
    if(key==='sourceUrl')input.type='url';
    if(key==='year')input.inputMode='numeric';
    input.oninput=()=>{pubDirty=true;$('#pubApproval').checked=false;$('#pubResult').textContent='';};
    label.append(input);$('#pubFields').append(label);
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const output=$('#pubResult');
    try{
      const meta=Object.fromEntries(new FormData(form));
      const {record}=await request('publication',{meta,original:p.slug,approved:$('#pubApproval').checked});
      if(!$('#pubApproval').checked||JSON.stringify(meta)!==JSON.stringify(Object.fromEntries(new FormData(form))))return;
      const blob=new Blob([JSON.stringify(record,null,2)+'\n'],{type:'application/json'});
      download(blob,record.slug+'.json').click();
      pubDirty=false;
      output.textContent='Ekspor siap. Tinjau entri sebelum menyalin ke data/content.json.';
    }catch(err){output.textContent=err.message;}
  };
  form.querySelector('input').focus();
}
$('#newPublication').onclick=()=>editPublication();

function render(){
  const term=$('#query').value.toLowerCase();
  const match=v=>JSON.stringify(v).toLowerCase().includes(term);
  $('#stats').replaceChildren();
  for(const [label,n] of [['Artikel terbit',data.rows.length],['Draf lokal',data.local.length],['Berkas gambar',data.media.length]]){
    const box=el('div',label,'box');
    box.prepend(el('strong',n));
    $('#stats').append(box);
  }
  if(tab==='Media'){
    $('#tiles').replaceChildren();
    const filter=$('#mediaType').value;
    const results=data.media.filter(match).filter(m=>{
      if(filter==='used'||filter==='free')return Boolean(m.uses.length)===(filter==='used');
      if(filter)return m.path.endsWith('.webp')===(filter==='webp');
      return true;
    });
    $('#mediaCount').textContent=results.length+' berkas';
    for(const m of results){
      const box=el('div',null,'box'), img=el('img'), info=el('small');
      img.alt=m.path; img.loading='lazy';
      img.onload=()=>{
        const width=m.width||img.naturalWidth;
        info.textContent=width+' × '+(m.height||img.naturalHeight)+(width<1000?' · Resolusi kecil untuk sampul':'');
      };
      img.onerror=()=>info.textContent='Tidak dapat dibaca';
      img.src='/'+(m.width?m.thumbnail:m.path);
      box.append(img,el('h3',m.path),info,el('p',m.path.split('.').pop().toUpperCase()+' · '+Math.ceil(m.size/1024)+' KiB'),
        el('p',[...new Set(m.uses)].join(', ')||'Tanpa rujukan artikel'));
      if(m.path.endsWith('.webp'))box.append(button('Pakai sebagai sampul',()=>{
        if(!current)edit(data.templates.education,true);
        if(fields.coverImage.value!==m.path){
          fields.imageAlt.value=fields.caption.value=fields.imageCredit.value='';
          fields.illustration.checked=true;
        }
        fields.coverImage.value=m.path;
        changed();
        show('Editor');fields.imageAlt.focus();
      }));
      if(current&&m.path.endsWith('.webp'))box.append(button('Tambah ke galeri',()=>{
        const group=addEntry('gallery',{image:m.path});
        changed();show('Editor');group.querySelector('[name=alt]').focus();
      }));
      $('#tiles').append(box);
    }
    return;
  }
  const list=$('#list');
  list.replaceChildren();
  if(tab==='Publikasi'){
    for(const p of data.publications.filter(match)){
      const card=el('div',null,'row');
      card.append(el('div',p.title+' · '+p.category),button('Sunting metadata',()=>editPublication(p)));
      list.append(card);
    }
    if(!list.children.length)list.append(el('p','Belum ada publikasi yang cocok.'));
    return;
  }
  for(const row of [...data.local,...data.rows].filter(match)){
    const a=row.meta;
    if($('#status').value&&$('#status').value!==a.status)continue;
    const line=el('article',null,'row'), desc=el('div');
    if(/^assets\/[\w/-]+\.webp$/.test(a.coverImage)){
      const img=el('img'); img.loading='lazy'; img.src='/'+(data.media.find(m=>m.path===a.coverImage)?.thumbnail||a.coverImage); img.alt='';line.append(img);
    }
    desc.append(el('small',(row.revision?'Draf lokal':'Terbit')+' · '+a.category),el('h3',a.title||a.slug),el('span',a.dateModified||a.slug));
    line.append(desc,button('Sunting',()=>edit(row)));
    list.append(line);
  }
  if(!list.children.length)list.append(el('p','Tidak ditemukan.'));
}
const labels={title:'Judul',slug:'Slug permanen',template:'Format',category:'Kategori',program:'Program',tags:'Tag, pisahkan dengan koma',
  author:'Penulis',authorType:'Jenis penulis',bio:'Profil penulis',reviewer:'Peninjau (opsional)',datePublished:'Terbit',dateModified:'Perubahan',
  excerpt:'Ringkasan',coverImage:'Jalur WebP sampul',imageAlt:'Teks alternatif',imageCredit:'Kredit',caption:'Takarir',
  body:'Isi Markdown',
  downloadUrl:'PDF lokal (opsional)',featured:'Sorotan',illustration:'Foto ilustrasi'};
function changed(){
  current.version=(current.version||0)+1;
  dirty=true;
  $('#approve').checked=false;
  previewHTML='';
  frame.hidden=true;
  say('Perubahan belum disimpan.');
}
function edit(row,fresh=false){
  if(dirty&&!confirm('Tinggalkan perubahan yang belum disimpan?'))return;
  const meta=row.meta;
  const existing=!fresh&&data.rows.find(r=>r.meta.slug===meta.slug);
  if(existing&&!row.revision&&data.local.some(r=>r.meta.slug===meta.slug)){
    say('Ada draf untuk slug ini. Sunting draf lokal agar revisi tetap utuh.');
    return;
  }
  current={meta,revision:row.revision,original:existing?meta.slug:undefined};
  versions(row);
  $('#fields').replaceChildren();
  $('#galleryRows').replaceChildren();
  $('#refRows').replaceChildren();
  for(const g of meta.gallery||[])addEntry('gallery',g);
  for(const ref of meta.references||[])addEntry('references',ref);
  const choices={authorType:['Person','Organization'],template:Object.keys(data.templates),category:data.categories,program:Object.keys(data.programs)};
  for(const [key,text] of Object.entries(labels)){
    const label=el('label',text);
    const multi=['body','excerpt'].includes(key);
    const input=el(choices[key]?'select':multi?'textarea':'input');
    fields[key]=input;
    input.name=key;
    if(choices[key])for(const v of choices[key])input.append(new Option(data.programs[v]||v,v));
    if(multi){label.className='wide';input.rows=key==='body'?16:4;}
    if(key.startsWith('date'))input.type='date';
    if(['illustration','featured'].includes(key)){
      input.type='checkbox'; input.checked=meta[key]??(key==='illustration');
    }else input.value=key==='body'?row.body:key==='tags'?meta.tags.join(', '):
      key==='authorType'?meta.authorType||'Person':
      fresh&&key==='slug'?'':meta[key]??'';
    input.readOnly=!!((row.revision&&key==='slug')||(existing&&['slug','datePublished'].includes(key)));
    input.oninput=changed;
    label.append(input);
    if(key==='coverImage')$('#fields').append(label,button('Buka media',()=>show('Media')));
    else $('#fields').append(label);
  }
  fields.template.onchange=()=>{
    const model=data.templates[fields.template.value];
    if(confirm('Gunakan kerangka format ini untuk mengganti isi dan kategori?')){
      fields.body.value=model.body;
      fields.category.value=model.meta.category;
    }
    changed();
  };
  dirty=false;frame.hidden=true;previewHTML='';$('#approve').checked=false;
  show('Editor');
  fields.title.focus();
  return true;
}
function collect(){
  const meta={...current.meta,gallery:entries('#galleryRows'),references:entries('#refRows')};
  for(const [key,input] of Object.entries(fields)){
    if(key==='body')continue;
    let value=input.value.trim();
    if(input.type==='checkbox')value=input.checked;
    if(key==='tags')value=value.split(',').map(v=>v.trim()).filter(Boolean);
    meta[key]=value||(['reviewer','downloadUrl'].includes(key)?null:value);
  }
  return {...current,meta,body:fields.body.value,approved:$('#approve').checked};
}
function preview(){
  if(!previewHTML)return;
  frame.srcdoc=previewHTML.replace('<html lang="id">','<html lang="id" data-theme="'+(night?'dark':'light')+'">');
  frame.hidden=false;
}
function download(blob,name){
  const a=el('a','Unduh '+name);
  a.href=URL.createObjectURL(blob);a.download=name;
  return a;
}
async function submit(action){
  try{
    const payload=collect();
    const editing=current;
    const version=current.version;
    if(action==='export'&&!payload.approved)throw Error('Konfirmasikan persetujuan redaksi.');
    if(action==='export'&&current.original&&!confirm('Ekspor revisi artikel terbit dengan slug yang sama?'))return;
    const result=await request(action,payload);
    if(current!==editing)return;
    if(version!==current.version){
      if(action==='save'){
        current.revision=result.revision;
        fields.slug.value=payload.meta.slug;
        fields.slug.readOnly=true;
        await load();
      }
      say('Isi berubah saat diproses. Simpan atau validasi kembali.');
      return;
    }
    if(action==='save'){
      current.revision=result.revision;
      fields.slug.readOnly=true;
      dirty=false;
      await load();
      versions(data.local.find(r=>r.meta.slug===payload.meta.slug));
      say('Revisi tersimpan di luar repositori.');
    }else if(action==='preview'){
      previewHTML=result.html;preview();say('Validasi lulus. Pratinjau lokal.');
    }else{
      download(new Blob([result.raw],{type:'text/markdown'}),payload.meta.slug+'.md').click();
      say('Ekspor disiapkan. Periksa berkas unduhan sebelum menyalin ke articles/.');
    }
  }catch(err){say(err.message);}
}
async function convert(){
  const file=$('#upload').files[0], name=$('#basename').value;
  $('#exports').replaceChildren();
  try{
    if(!file||file.size>12*1024*1024||!/^image\/(png|jpeg|webp)$/.test(file.type)||!/\.(png|jpe?g|webp)$/i.test(file.name))
      throw Error('Pilih JPEG, PNG atau WebP hingga 12 MiB.');
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))throw Error('Gunakan nama dasar huruf kecil dengan tanda hubung.');
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
    const sig=String.fromCharCode(...bytes);
    if(!(sig.startsWith('\xff\xd8\xff')||sig.startsWith('\x89PNG\r\n\x1a\n')||
      (sig.startsWith('RIFF')&&sig.endsWith('WEBP'))))throw Error('Format berkas ditolak.');
    const img=await createImageBitmap(file);
    if(img.width*img.height>40000000)throw Error('Maksimal 40 megapiksel.');
    for(const width of new Set([Math.min(1600,img.width),Math.min(640,img.width)])){
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=Math.max(1,Math.round(img.height*width/img.width));
      canvas.getContext('2d').drawImage(img,0,0,width,canvas.height);
      const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86));
      if(blob?.type!=='image/webp')throw Error('WebP tidak tersedia.');
      const filename=name+'-'+width+'w.webp';
      if(data.media.some(m=>m.path.endsWith('/'+filename)))throw Error('Nama sudah dipakai. Pilih nama baru.');
      $('#exports').append(download(blob,filename));
    }
    img.close();
    say('Turunan siap diunduh. Muat ulang Studio setelah menambahkan aset.');
  }catch(err){say(err.message);}
}
$('#resume').onclick=()=>show('Editor');
$('#convert').onclick=convert;
$('#create').onclick=()=>edit(data.templates.education,true);
$('#theme').onclick=()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
$('#size').onclick=()=>frame.classList.toggle('mobile');
$('#shade').onclick=()=>{night=!night;preview();};
$('#query').oninput=$('#status').onchange=$('#mediaType').onchange=render;
for(const action of ['save','preview','export'])$('#'+action).onclick=()=>submit(action);
const tabs=[...document.querySelectorAll('nav button')];
function openTab(){
  const tab=tabs.find(b=>b.textContent.toLowerCase()===location.hash.slice(1));
  show(tab?.textContent||'Dashboard');
}
for(const b of tabs)b.onclick=()=>{
  history.replaceState(null,'','#'+b.textContent.toLowerCase());
  show(b.textContent);
};
window.onbeforeunload=e=>{if(dirty||pubDirty){e.preventDefault();e.returnValue=true;}};
load().then(()=>{
  addEventListener('hashchange',openTab);
  openTab();
}).catch(err=>say(err.message));
