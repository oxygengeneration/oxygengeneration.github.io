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
  const result=await r.json();
  if(!r.ok)throw Error(result.error);
  data=result;
}
function reviewPanel(){
  const code=()=>$('#reviewCode').value.trim().toUpperCase();
  const step=$('#reviewStep'), note=$('#reviewNote'), clear=$('#reviewClear');
  const inputs=[...document.querySelectorAll('[data-ms]')];
  const field=$('#reviewCode');
  function choose(value){
    field.value=value;
    note.value='';
    const latest=data.reviews.filter(row=>row.code===code()).at(-1);
    for(const input of inputs)input.value=latest?.meta?.[input.dataset.ms]||'';
    update();
  }
  const panels=[...document.querySelectorAll('#reviewPanel details')];
  const mode=tab==='Volumes & Issues'?4:tab==='Reviewers'?3:tab==='Manuscripts'?0:-1;
  panels.forEach((panel,i)=>panel.open=i===mode);
  $('#scienceHelp').textContent=mode===4?'Pilih naskah untuk mencatat volume dan edisi.':mode===3?'Gunakan kode penelaah dalam catatan telaah. Undangan eksternal dinonaktifkan.':'';
  $('#scienceNew').onclick=()=>{choose('');panels[0].open=panels[3].open=true;field.focus()};
  function update(){
    const latest=[...new Map(data.reviews.map(row=>[row.code,row])).values()];
    const cards={'Manuscripts':latest.length,'Under Review':latest.filter(r=>r.step==='Telaah').length,
      Accepted:latest.filter(r=>['Terima','Penyuntingan'].includes(r.step)).length,
      Published:latest.filter(r=>['Terbit','Arsip'].includes(r.step)).length};
    $('#scienceStats').replaceChildren(...Object.entries(cards).map(([k,v])=>{
      const card=el('div',k,'box');card.prepend(el('strong',v));return card;
    }));
    $('#scienceList').replaceChildren(...latest.map(r=>button([r.code,r.meta?.title,r.meta?.volume,r.meta?.issue,r.step].filter(Boolean).join(' · '),()=>choose(r.code))));
    const rows=data.reviews.filter(r=>r.code===code());
    const next=data.transitions[rows.at(-1)?.step||'Baru'];
    $('#reviewCodes').replaceChildren(...[...new Set(data.reviews.map(r=>r.code))].map(c=>el('option',c)));
    $('#reviewLog').replaceChildren(...rows.map(r=>el('li',new Date(r.date).toLocaleString('id-ID')+' · '+r.step+(r.clear?' (bebas konflik)':'')+' — '+r.note)));
    step.replaceChildren(...next.map(s=>el('option',s)));
    $('#reviewSave').disabled=!next.length;
    clear.checked=false;
    step.onchange();
  }
  step.onchange=()=>$('#reviewConflict').hidden=step.value!=='Telaah';
  field.oninput=()=>{
    if(data.reviews.some(r=>r.code===code())||!code())choose(field.value);
    else update();
  };
  $('#reviewSave').onclick=async()=>{
    const id=code();
    try{
      const row=await request('review',{code:id,meta:Object.fromEntries(inputs.map(input=>[input.dataset.ms,input.value.trim()])),step:step.value,note:note.value,clear:clear.checked,revision:data.reviews.filter(r=>r.code===id).length});
      data.reviews.push(row);
      if(code()===id){note.value='';update()}
      say('Tahap simulasi tersimpan.');
    }catch(e){say(e.message)}
  };
  update();
}
function show(name){
  if(name==='Telaah')name='Scientific Journals';
  const science=['Scientific Journals','Manuscripts','Volumes & Issues','Reviewers'].includes(name)&&!!data.reviews;
  if(!data.reviews&&['Scientific Journals','Manuscripts','Volumes & Issues','Reviewers'].includes(name))name='Dashboard';
  $('#create').hidden=science;
  for(const id of ['reviewTab','msTab','issueTab','reviewersTab'])$('#'+id).hidden=!data.reviews;
  $('#reviewPanel').hidden=!science;
  tab=name;
  $('#resume').hidden=!current||name==='Editor';
  say('');
  $('h1').textContent=name==='Scientific Journals'?'Scientific Publications':name;
  for(const b of document.querySelectorAll('nav button')){
    if(b.textContent===name)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  }
  for(const [id,names] of Object.entries({stats:['Dashboard'],controls:['Dashboard','Artikel','Media','Publikasi'],
    list:['Dashboard','Artikel','Publikasi'],publication:['Publikasi'],catalog:['Katalog'],library:['Media'],guide:['Panduan'],editor:['Editor']}))
    $('#'+id).hidden=!names.includes(name);
  $('#status').hidden=!['Dashboard','Artikel'].includes(name);
  $('#query').value='';
  $('#status').value='';
  if(!$('#reviewPanel').hidden)return reviewPanel();
  if(name==='Katalog')return catalog();
  if(!$('#editor').hidden)return;
  render();
}
async function request(action,payload){
  const r=await fetch('/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Studio':data.token},body:JSON.stringify(payload)});
  const result=await r.json();
  if(!r.ok)throw Error(result.error||result.message||'Permintaan gagal');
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
    if(canEditPhoto())group.append(button('Edit atau ganti foto',()=>openPhoto(group.querySelector('[name=image]').value,group)));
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
      const {record}=await request('publication',{meta,original:p.slug,version:p.version,approved:$('#pubApproval').checked});
      if(data.role){
        pubDirty=false;await load();form.hidden=true;render();say('Metadata tersimpan di ruang redaksi.');return;
      }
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
  for(const [label,n] of [['Artikel terbit',data.rows.length],[data.role?'Naskah privat':'Draf lokal',data.local.length],['Berkas gambar',data.media.length]]){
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
      if(canEditPhoto())box.append(button('Edit foto',()=>openPhoto(m.path)));
      $('#tiles').append(box);
    }
    return;
  }
  const list=$('#list');
  list.replaceChildren();
  if(tab==='Publikasi'){
    for(const p of data.publications.filter(match)){
      const card=el('div',null,'row');
      card.append(el('div',p.title+' · '+p.category));
      if(data.role!=='writer')card.append(button('Sunting metadata',()=>editPublication(p)));
      list.append(card);
      if(data.role)recordActions(card,p);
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
    desc.append(el('small',(phases[row.phase]||(row.revision?'Draf lokal':'Terbit'))+' · '+a.category),el('h3',a.title||a.slug),el('span',a.dateModified||a.slug));
    line.append(desc,button('Sunting',()=>edit(row)));
    list.append(line);
  }
  if(!list.children.length)list.append(el('p','Tidak ditemukan.'));
}
const labels={title:'Judul',slug:'URL slug permanen',seoTitle:'Judul SEO (opsional, maks. 90)',metaDescription:'Meta description (opsional, maks. 200)',canonical:'Canonical URL otomatis dari slug',template:'Format',category:'Kategori',program:'Program',tags:'Kata kunci dan tag topik, pisahkan dengan koma',
  author:'Penulis',authorType:'Jenis penulis',bio:'Profil penulis',reviewer:'Peninjau (opsional)',datePublished:'Terbit',dateModified:'Perubahan',
  excerpt:'Ringkasan',coverImage:'Jalur WebP sampul',imageAlt:'Teks alternatif',imageCredit:'Kredit',caption:'Takarir',
  body:'Isi Markdown',
  downloadUrl:'PDF lokal (opsional)',featured:'Sorotan',illustration:'Gambar stok (penanda internal)'};
function seoPreview(){
  const slug=fields.slug.value.trim();
  const url=slug?'https://oxygengeneration.github.io/insights/'+slug+'.html':'';
  fields.canonical.value=url;
  const title=fields.seoTitle.value.trim()||fields.title.value.trim()+' | OxyGen';
  const desc=fields.metaDescription.value.trim()||fields.excerpt.value.trim();
  $('#seoUrl').textContent=url;
  $('#seoHeading').textContent=$('#shareTitle').textContent=title;
  $('#seoSnippet').textContent=$('#shareSummary').textContent=desc;
  const photo=$('#seoPhoto'), media=data.media.find(m=>m.path===fields.coverImage.value.trim());
  photo.hidden=!media;
  if(media){
    const src=media.thumbnail||media.path;
    if(photo.getAttribute('src')!==src)photo.src=src;
    photo.alt=fields.imageAlt.value.trim();
  }else photo.removeAttribute('src');
  const issues=[];
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))issues.push('Periksa slug');
  if(!fields.title.value.trim()||!desc)issues.push('Lengkapi judul dan deskripsi');
  if(!photo.alt||!media)issues.push('Periksa foto dan teks alternatif');
  $('#seoStatus').textContent=title.length+' karakter judul · '+desc.length+' karakter deskripsi '+issues.join(' · ');
}
let saveTimer;
function changed(){
  clearTimeout(saveTimer);
  const target=current;
  if(data.role&&current?.phase==='draft')saveTimer=setTimeout(()=>{
    if(current===target&&dirty&&!$('#save').disabled&&!$('#editor').hidden)submit('save');
  },20000);
  if(fields.canonical)seoPreview();
  current.version=(current.version||0)+1;
  dirty=true;
  if(data.role&&current.phase==='ready')quickControl();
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
    say('Ada draf untuk slug ini. Sunting draf tersebut agar revisi tetap utuh.');
    return;
  }
  current={meta,revision:row.revision,phase:row.phase,original:existing?meta.slug:undefined};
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
    if(key==='coverImage'){
      const actions=el('div',null,'actions');
      actions.append(button('Buka media',()=>show('Media')));
      if(canEditPhoto()){
        const change=button('Edit atau ganti sampul',()=>openPhoto(fields.coverImage.value,'cover'));
        change.id='editCover';actions.append(change);
      }
      $('#fields').append(label,actions);
    }
    else $('#fields').append(label);
  }
  fields.canonical.readOnly=true;
  fields.seoTitle.maxLength=90;
  fields.metaDescription.maxLength=200;
  seoPreview();
  fields.template.onchange=()=>{
    if(data.role)quickControl();
    const model=data.templates[fields.template.value];
    if(confirm('Gunakan kerangka format ini untuk mengganti isi dan kategori?')){
      fields.body.value=model.body;
      fields.category.value=model.meta.category;
    }
    changed();
  };
  visualEditor();
  dirty=false;frame.hidden=true;previewHTML='';$('#approve').checked=false;
  workflow(row);
  show('Editor');
  fields.title.focus();
  return true;
}
function collect(){
  seoPreview();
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
  if(action==='save'){
    if($('#save').disabled)return;
    $('#save').disabled=true;
    clearTimeout(saveTimer);
  }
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
      current.phase=result.phase;
      fields.slug.readOnly=true;
      dirty=false;
      await load();
      const saved=data.local.find(r=>r.meta.slug===payload.meta.slug);
      versions(saved);workflow(saved);
      say('Revisi tersimpan di luar repositori.');
    }else if(action==='preview'){
      previewHTML=result.html;preview();say(data.role?'Pratinjau ringkas. Generator memeriksa format akhir saat rilis.':'Validasi lulus. Pratinjau lokal.');
    }else{
      download(new Blob([result.raw],{type:'text/markdown'}),payload.meta.slug+'.md').click();
      say('Ekspor disiapkan. Periksa berkas unduhan sebelum menyalin ke articles/.');
    }
  }catch(err){say(err.message);}
  finally{if(action==='save')$('#save').disabled=false;}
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
      canvas.getContext('2d',{alpha:false}).drawImage(img,0,0,width,canvas.height);
      const blob=await photoWebP(await new Promise(r=>canvas.toBlob(r,'image/webp',.86)));
      if(blob?.type!=='image/webp')throw Error('WebP tidak tersedia.');
      const filename=name+'-'+width+'w.webp';
      if(data.media.some(m=>m.path.endsWith('/'+filename)))throw Error('Nama sudah dipakai. Pilih nama baru.');
      $('#exports').append(download(blob,filename));
      if(data.role)$('#exports').append(button('Unggah privat '+width+' px',async()=>{
        try{
          const r=await fetch('/upload?name='+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':'image/webp','X-Studio':data.token},body:blob});
          const out=await r.json();
          if(!r.ok)throw Error(out.error);
          await load();render();say('Foto privat tersimpan. '+out.path);
        }catch(err){say(err.message);}
      }));
    }
    img.close();
    say('Turunan siap diunduh. Muat ulang Studio setelah menambahkan aset.');
  }catch(err){say(err.message);}
}
const phases={draft:'Draf',review:'Menunggu tinjauan',approved:'Disetujui',ready:'Siap rilis'};
function online(){
  if(data.role==='admin'&&data.mode){
    const toggle=button('',async()=>{
      const mode=data.mode==='team'?'solo':'team';
      if(!confirm(mode==='solo'?'Izinkan Super Admin menyiapkan berita dan esai foto tanpa persetujuan editor lain?':'Wajibkan persetujuan editor lain?'))return;
      try{data.mode=(await request('mode',{mode,confirm:true})).mode;update();say('Mode diperbarui. Buka ulang artikel.');}
      catch(e){say(e.message);}
    });
    const update=()=>toggle.textContent=data.mode==='team'?'Mode tim · Ubah':'Mode tunggal · Ubah';
    toggle.id='modeToggle';update();$('#logout').before(toggle);
  }
  $('header small').textContent='RUANG REDAKSI · '+({writer:'Penulis',editor:'Editor',admin:'Super Admin'})[data.role];
  $('#catalogTab').hidden=false;
  $('#logout').hidden=false;
  $('#logout').onclick=async()=>{
    if((dirty||pubDirty)&&!confirm('Keluar dan tinggalkan perubahan yang belum tersimpan?'))return;
    try{await request('logout',{});dirty=pubDirty=false;location.replace('/');}catch(err){say(err.message);}
  };
  $('#status option[value=draft]').textContent='Naskah privat';
  $('#newPublication').hidden=data.role==='writer';
  $('#record p').textContent='Simpan metadata privat untuk ditinjau sebelum rilis katalog.';
  $('#record button[type=submit]').textContent='Simpan metadata';
  $('#library p').textContent='Siapkan foto berizin. Unggah kedua ukuran WebP secara privat, maksimal 512 KiB per ukuran. Gunakan nama unik.';
  $('#guide ol').replaceChildren(...[
    'Buat artikel dan pilih program, kategori, tag serta sampul berizin.',
    'Simpan draf, periksa pratinjau, lalu ajukan revisi untuk ditinjau.',
    'Editor lain memeriksa isi, metadata dan hak penggunaan sebelum menyetujui.',
    'Super Admin menyiapkan paket rilis. Situs berubah setelah pemeriksaan generator dan integrasi GitHub.'
  ].map(t=>el('li',t)));
}
function visualEditor(){
  const area=fields.body, panel=el('div',null,'wide box');
  const toolbar=el('div',null,'actions'),live=el('div',null,'live');
  const format=(prefix,suffix='')=>{
    const a=area.selectionStart,b=area.selectionEnd;
    const start=suffix?a:area.value.lastIndexOf('\n',a-1)+1;
    const selected=area.value.slice(start,b);
    area.setRangeText(prefix+(selected||'Teks')+suffix,start,b,'select');
    area.setSelectionRange(start+prefix.length,area.selectionEnd-suffix.length);
    area.focus();area.dispatchEvent(new Event('input'));
  };
  for(const [label,prefix,end] of [['Subjudul','## '],['Tebal','**','**'],['Miring','*','*'],['Kutipan','> '],['Daftar','- '],['Nomor','1. '],['Garis bawah','++','++'],['Tautan','[','](https://)'],['Tabel','\n| Kolom A | Kolom B |\n| --- | --- |\n| ',' | Isi |\n']])
    toolbar.append(button(label,()=>format(prefix,end)));
  const update=()=>{
    live.replaceChildren();
    for(const [index,line] of area.value.split('\n').entries()){
      if(!line.trim())continue;
      const prefix=['### ','## ','> ','- '].find(p=>line.startsWith(p))||'';
      const block=el(({'## ':'h2','### ':'h3','> ':'blockquote','- ':'li'})[prefix]||'p');
      const editable=!/[\[\]*|]/.test(line)&&!line.startsWith('::');
      for(const t of line.slice(prefix.length).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)){
        const n=t.startsWith('**')?2:t.startsWith('*')?1:0;
        block.append(n&&t.endsWith('*'.repeat(n))&&t.length>2*n?el(n===2?'strong':'em',t.slice(n,-n)):t);
      }
      if(editable){
        block.contentEditable='plaintext-only';
        block.setAttribute('aria-label','Sunting baris '+(index+1));
        block.onbeforeinput=e=>{
          if(['insertParagraph','insertLineBreak','insertFromDrop'].includes(e.inputType))e.preventDefault();
        };
        block.oninput=()=>{
          const lines=area.value.split('\n');
          lines[index]=prefix+block.textContent.replace(/[\r\n]+/g,' ');
          area.value=lines.join('\n');changed();
        };
      }
      live.append(block);
    }
  };
  area.addEventListener('input',update);
  fields.template.addEventListener('change',update);
  area.parentElement.before(toolbar);
  toolbar.classList.add('wide');
  panel.append(el('small','TAMPILAN LANGSUNG'),el('p','Klik paragraf biasa atau subjudul untuk menyunting langsung. Gunakan kolom Markdown untuk format gabungan.'),live);
  area.parentElement.after(panel);update();
  const tags=data.records?.filter(r=>r.kind==='tags')||[];
  if(tags.length){
    const picks=el('div',null,'actions wide');
    for(const tag of tags)picks.append(button('+ '+tag.title,()=>{
      fields.tags.value=[...new Set([...fields.tags.value.split(',').map(x=>x.trim()).filter(Boolean),tag.title])].join(', ');
      changed();
    }));
    fields.tags.parentElement.after(picks);
  }
}
let historyTimer;
async function publicationHistory(row,box){
  if(!box.isConnected)return;
  try{
    const items=await request('history',{slug:row.meta.slug});
    if(!box.isConnected)return;
    const labels={queued:'Menunggu deployment',running:'Sedang dipublikasikan',published:'Berhasil dipublikasikan',failed:'Gagal dipublikasikan'};
    box.replaceChildren(el('summary','Riwayat publikasi · '+(items.length?labels[items[0].state]:'Kosong')));
    const link=(text,url)=>{const a=el('a',text);a.target='_blank';a.rel='noopener noreferrer';a.href=url;return a;};
    const site='https://oxygengeneration.github.io/';
    box.append(link('Lihat Website',site));
    if(row.catalog&&items.some(i=>i.state==='published')){
      const r=row.catalog,kind=({portfolio:'projects',agenda:'events'})[r.kind]||r.kind;
      box.append(' · ',link('Lihat entri',site+'hub.html?section='+kind+'&item='+r.slug));
    }else if(items.some(i=>i.state==='published'))box.append(' · ',link('Lihat Artikel',site+'insights/'+row.meta.slug+'.html'));
    for(const item of items){
      const line=el('p',new Date(item.started).toLocaleString('id-ID')+' · '+labels[item.state]);
      if(item.run)line.append(' · ',link('GitHub Actions','https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/'+item.run));
      box.append(line);
    }
    const active=['queued','running'].includes(items[0]?.state);
    const publish=row.catalog?null:$('#publish');
    if(publish){
      publish.disabled=active||items.some(i=>i.revision===row.revision&&i.state==='published');
      if(items[0]?.state==='failed')publish.textContent='Coba publikasikan lagi';
    }
    if(active)historyTimer=setTimeout(()=>publicationHistory(row,box),10000);
  }catch(e){box.replaceChildren(el('summary',e.message));}
}
function quickControl(){
  const b=$('#quickPublish');
  const update=current.phase==='ready'&&dirty;
  b.hidden=data.role!=='admin'||!(update||['draft','review'].includes(current.phase||'draft'))||!['news','field'].includes(fields.template.value);
  b.textContent=current.phase==='review'?'Tarik dari tinjauan & publikasikan':update||current.original?'Publikasikan perubahan':'Simpan & Publikasikan';
  b.disabled=!data.canPublish;
  b.title=data.canPublish?'Terbitkan artikel kegiatan setelah konfirmasi':'Periksa pengaturan publikasi Worker';
}
$('#quickPublish').onclick=async()=>{
  const b=$('#quickPublish'),save=$('#save');
  if(b.hidden||b.disabled||save.disabled||data.role!=='admin'||!data.canPublish)return;
  const reviewing=current.phase==='review';
  const updating=current.phase==='ready';
  const payload=collect(),target=current,version=current.version;
  const slug=payload.meta.slug;
  if((reviewing||updating)&&slug!==target.meta.slug)return say('Pertahankan slug artikel untuk memperbarui revisi ini.');
  if(!['news','field'].includes(payload.meta.template))return;
  const solo=data.mode==='solo';
  if(!confirm((solo?'':'Aktifkan mode tunggal untuk redaksi? Mode ini mengizinkan Super Admin menerbitkan berita dan esai foto tanpa persetujuan editor lain.\n\n')+
      (reviewing?'Tarik artikel dari tinjauan tanpa persetujuan editor lain?\n\n':'')+
      'Simpan dan publikasikan “'+payload.meta.title+'” ke website sekarang?'))return;
  clearTimeout(saveTimer);
  save.disabled=b.disabled=true;
  const editor=$('#editor');
  editor.inert=true;
  let returned,saved,ready,message;
  try{
    say('Memeriksa naskah…');
    await request('preview',payload);
    if(current!==target||current.version!==version)return;
    if(updating){
      const history=await request('history',{slug});
      if(history.some(item=>['queued','running'].includes(item.state)))throw Error('Publikasi sebelumnya masih berjalan. Tunggu hingga selesai lalu coba lagi.');
    }
    if(reviewing||updating){
      returned=await request('return',{slug,revision:payload.revision});
      payload.revision=returned.revision;
    }
    saved=await request('save',payload);
    if(current!==target||current.version!==version)return;
    current.revision=saved.revision;
    dirty=false;
    if(!solo){
      data.mode=(await request('mode',{mode:'solo',confirm:true})).mode;
      $('#modeToggle').textContent='Mode tunggal · Ubah';
    }
    ready=await request('direct',{slug,revision:saved.revision,confirm:true});
    say('Mengirim revisi ke GitHub…');
    message=(await request('actions/publish',{slug,revision:ready.revision,confirm:true})).message;
  }catch(e){
    if(returned&&!saved&&current===target){
      current.phase='draft';
      current.revision=returned.revision;
      workflow(current);
    }
    message=(saved?'Draf tersimpan. ':returned?'Kembali ke draf. Perubahan belum tersimpan. ':'')+e.message;
  }
  finally{
    editor.inert=false;
    save.disabled=b.disabled=false;
    if(saved&&current===target){
      try{
        await load();
        if(current===target){
          edit(data.local.find(r=>r.meta.slug===slug));
          const box=$('#workflow details');
          if(box)box.open=true;
        }
      }catch{message='Revisi tersimpan. Muat ulang dan periksa riwayat sebelum mencoba lagi.';}
    }
    if(message)say(message);
  }
};
function workflow(row){
  clearTimeout(historyTimer);
  if(!data.role)return;
  quickControl();
  const bar=$('#workflow'),phase=row.phase||'draft';
  $('#save').hidden=phase!=='draft';
  $('#export').hidden=true;
  $('#approve').parentElement.hidden=!['review','approved'].includes(phase)||data.role==='writer';
  bar.hidden=false;bar.replaceChildren(el('strong',phases[phase]));
  if(data.role==='admin'&&!data.canPublish)bar.append(el('small','Publikasi terkunci. Periksa token dispatch dan kunci Worker.'));
  if(!row.revision)return;
  const box=el('details');
  const add=(label,path)=>bar.append(button(label,async event=>{
    const control=event.currentTarget;
    if(dirty)return say('Gunakan revisi tersimpan. Simpan perubahan atau buka kembali naskah.');
    try{
      if(path==='actions/publish'&&!confirm('Terbitkan revisi yang disetujui ke website publik?'))return;
      if(path==='direct'&&!confirm('Siapkan artikel kegiatan ini untuk publikasi tanpa persetujuan editor lain?'))return;
      control.disabled=true;
      const result=await request(path,{slug:row.meta.slug,revision:row.revision,confirm:path==='direct'||$('#approve').checked});
      if(path==='actions/publish'){say(result.message);box.open=true;return;}
      if(path==='package'){
        download(new Blob([JSON.stringify(result)],{type:'application/json'}),row.meta.slug+'.studio.json').click();
        return say('Paket bertanda tangan berlaku 15 menit. Lanjutkan pemeriksaan rilis di komputer pengelola.');
      }
      await load();edit(data.local.find(r=>r.meta.slug===row.meta.slug));say(phases[result.phase]);
    }catch(err){say(err.message);}
    finally{
      control.disabled=false;
      if(path==='actions/publish'){clearTimeout(historyTimer);publicationHistory(row,box);}
    }
  }));
  if(phase==='draft'&&data.role==='admin'&&data.mode==='solo'&&['news','field'].includes(row.meta.template))add('Siapkan langsung','direct');
  if(phase==='draft')add('Ajukan tinjauan','submit');
  if(data.role!=='writer'&&['review','approved'].includes(phase))add('Kembalikan ke draf','return');
  if(data.role!=='writer'&&phase==='review')add('Setujui revisi','approve');
  if(data.role==='admin'&&phase==='approved')add('Siapkan rilis','release');
  if(data.role==='admin'&&phase==='ready'){
    if(data.canPublish){add('Publikasikan','actions/publish');bar.lastChild.id='publish';}
    else bar.append(el('small','Publikasi otomatis belum dikonfigurasi.'));
    add('Unduh paket rilis','package');
    add('Buka siklus baru','return');
  }
  if(data.canPublish){bar.append(box);publicationHistory(row,box);}
}
function recordActions(line,r){
  if(data.role==='writer'||!r.version)return;
  const key=r.kind+':'+r.slug;
  const pending=data.queue?.find(x=>x.key===key);
  const phase=pending?.phase||'draft';
  const controls=el('div',null,'actions');
  line.append(controls);
  const refresh=async()=>{await load();if(tab==='Katalog')catalog();else render();};
  const action=(text,path,lifecycle)=>controls.append(button(text,async e=>{
    if(!confirm(text+' · '+r.title+'?'))return;
    const b=e.currentTarget;b.disabled=true;
    try{
      const result=await request(path,{slug:key,revision:pending?.revision,version:r.version,kind:r.kind,meta:r,lifecycle,confirm:true});
      await refresh();say(result.message||'Status diperbarui.');
    }catch(err){say(err.message);}finally{b.disabled=false;}
  }));
  controls.append(el('small',r.lifecycle==='deleted'?'Sampah':r.lifecycle?'Arsip':phases[phase]));
  if(phase==='draft'&&data.role==='admin'){
    if(r.lifecycle)action('Pulihkan','record');
    else {action('Arsipkan draf','record','archived');action('Hapus draf','record','deleted');}
  }
  if(r.lifecycle||!['programs','services','expertise','agenda','portfolio','publications'].includes(r.kind)||r.category==='Artikel ilmiah')return;
  if(phase==='draft')action('Ajukan tinjauan','nominate');
  if(phase==='review')action('Setujui','approve');
  if(phase==='approved'&&data.role==='admin')action('Siapkan rilis','release');
  if(phase!=='draft'&&(phase!=='ready'||data.role==='admin'))action('Kembali ke draf','return');
  if(phase==='ready'&&data.canPublish){
    action('Publikasikan','actions/publish');
    const box=el('details');controls.append(box);
    publicationHistory({meta:{slug:key},revision:pending.revision,catalog:r},box);
  }
}
function catalog(){
  const kind=$('#kind').value, container=$('#records'),form=$('#recordFields');
  container.replaceChildren();form.hidden=true;
  const canEdit=data.role!=='writer';
  $('#addRecord').hidden=!canEdit;
  const open=(entry={})=>{
    form.replaceChildren();form.hidden=false;
    const inputs={};
    for(const [name,label] of Object.entries({slug:'Slug',title:'Nama',...(kind==='agenda'?{date:'Tanggal'}:{}),
      ...(!['categories','tags'].includes(kind)?{summary:'Ringkasan',body:'Keterangan'}:{})})){
      const l=el('label',label),i=el(name==='body'?'textarea':'input');
      if(name==='date')i.type='date';
      i.value=entry[name]||'';i.readOnly=name==='slug'&&!!entry.slug;
      inputs[name]=i;l.append(i);form.append(l);
    }
    const preview=el('div',null,'box');
    form.append(button('Pratinjau',()=>preview.replaceChildren(...Object.values(inputs).map(i=>el('p',i.value)))),preview);
    form.append(button('Simpan entri',async()=>{
      try{
        const meta=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()]));
        await request('record',{kind,meta,version:entry.version});
        await load();catalog();say('Entri tersimpan.');
      }catch(err){say(err.message);}
    }));
    inputs.title.focus();
  };
  $('#addRecord').onclick=()=>open();
  for(const r of data.records.filter(v=>v.kind===kind)){
    const line=el('div',null,'row');
    line.append(el('div',[r.title,r.date,r.summary].filter(Boolean).join(' · ')));
    if(canEdit)line.append(button('Sunting',()=>open(r)));
    container.append(line);
    recordActions(line,r);
  }
  if(!container.children.length)container.append(el('p','Belum ada entri.'));
}
$('#kind').onchange=catalog;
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
  const hash=location.hash.slice(1).replaceAll('%20',' ').replaceAll('%26','&');
  const tab=tabs.find(b=>b.textContent.toLowerCase()===(hash==='telaah'?'scientific journals':hash));
  show(tab?.textContent||'Dashboard');
}
for(const b of tabs)b.onclick=()=>{
  history.replaceState(null,'','#'+b.textContent.toLowerCase());
  show(b.textContent);
};
window.onbeforeunload=e=>{if(dirty||pubDirty){e.preventDefault();e.returnValue=true;}};
load().then(()=>{
  $('#photoNew').hidden=!canEditPhoto();
  $('#photoNew').onclick=()=>openPhoto('');
  if(data.role)online();
  addEventListener('hashchange',openTab);
  openTab();
}).catch(err=>say(err.message));
