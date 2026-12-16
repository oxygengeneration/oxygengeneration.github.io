'use strict';
// Canvas may add an ICC profile. Keep only the opaque VP8 frame.
async function photoWebP(blob){
  if(blob?.type!=='image/webp')throw Error('Browser tidak mendukung WebP.');
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const view=new DataView(bytes.buffer);
  for(let offset=12;offset+8<=bytes.length;){
    const size=view.getUint32(offset+4,true);
    const end=offset+8+size+(size%2);
    if(end>bytes.length)break;
    if(String.fromCharCode(...bytes.slice(offset,offset+4))==='VP8 '){
      const header=bytes.slice(0,12);
      new DataView(header.buffer).setUint32(4,4+end-offset,true);
      return new Blob([header,bytes.slice(offset,end)],{type:'image/webp'});
    }
    offset=end;
  }
  throw Error('Gunakan foto statis tanpa transparansi.');
}
function canEditPhoto(){return !data.role||data.role==='admin';}

function openPhoto(path,target=null){
  if(!canEditPhoto())return;
  if(target&&current?.phase&&current.phase!=='draft')return say('Kembalikan artikel ke draf sebelum mengganti foto.');
  const dialog=$('#photoEditor'),canvas=$('#crop'),notice=$('#photoNotice'),apply=$('#photoApply');
  const width=$('#photoWidth'),ratio=$('#photoRatio'),zoom=$('#scale'),x=$('#posX'),y=$('#posY');
  const source=$('#photoSource'),file=$('#replacement'),controls=$('.photoControls');
  const ctx=canvas.getContext('2d',{alpha:false});
  let bitmap,box,drag,busy=false,requestId=0,original=false;
  const fallback=()=>{canvas.width=1;canvas.height=1;$('#dimensions').textContent='';apply.disabled=true;};
  function draw(){
    if(!bitmap)return;
    const [a,b]=ratio.value.split('/').map(Number);
    const aspect=a?a/b:bitmap.width/bitmap.height;
    const w=Math.min(bitmap.width,bitmap.height*aspect)*100/Number(zoom.value);
    const h=w/aspect,dx=Math.max(0,bitmap.width-w),dy=Math.max(0,bitmap.height-h);
    box={w,h,dx,dy};
    x.disabled=dx<.5;y.disabled=dy<.5;
    $('#scaleText').textContent=(zoom.value/100).toFixed(2)+'×';
    const limit=Math.max(1,Math.floor(Math.min(w+1e-6,1600,2400*aspect)));
    width.max=limit;
    if(width.valueAsNumber>limit)width.value=limit;
    const out=width.valueAsNumber;
    if(!width.validity.valid||!Number.isInteger(out)||out<1){
      apply.disabled=true;notice.textContent='Masukkan lebar 1 sampai '+limit+' piksel.';return;
    }
    canvas.width=out;canvas.height=Math.max(1,Math.round(out/aspect));
    ctx.fillStyle='#fff';ctx.fillRect(0,0,out,canvas.height);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(bitmap,dx*x.value/1000,dy*y.value/1000,w,h,0,0,out,canvas.height);
    $('#dimensions').textContent=bitmap.width+' × '+bitmap.height+' px → '+out+' × '+canvas.height+' px'+(out>640?' + versi 640 px':'');
    notice.textContent=out<640?'Resolusi kecil untuk sampul. Pilih foto yang lebih besar bila tersedia.':'';
    apply.disabled=false;
  }
  function reset(){
    zoom.value=100;x.value=y.value=500;ratio.value='0';width.value=1600;draw();
  }
  async function loadPhoto(input){
    const id=++requestId;
    bitmap?.close();bitmap=null;fallback();drag=null;
    notice.textContent='Memuat foto…';
    try{
      let blob=input;
      if(typeof input==='string'){
        if(!data.media.some(m=>m.path===input))throw Error('Pilih foto dari Media atau perangkat.');
        const r=await fetch('/'+input,{redirect:'error'});
        if(!r.ok)throw Error('Foto tidak tersedia. Periksa sesi Anda.');
        blob=await r.blob();
      }
      if(!blob||!/^image\/(jpeg|png|webp)$/.test(blob.type)||blob.size>12*1024*1024)
        throw Error('Pilih JPEG, PNG atau WebP hingga 12 MiB.');
      const sig=String.fromCharCode(...new Uint8Array(await blob.slice(0,12).arrayBuffer()));
      if(!sig.startsWith('\xff\xd8\xff')&&!sig.startsWith('\x89PNG\r\n\x1a\n')&&!(sig.startsWith('RIFF')&&sig.endsWith('WEBP')))
        throw Error('Format foto tidak dikenali.');
      const img=await createImageBitmap(blob);
      if(id!==requestId){img.close();return;}
      if(img.width*img.height>40000000){img.close();throw Error('Batas foto 40 megapiksel.');}
      bitmap=img;original=input===path;reset();
    }catch(err){if(id===requestId)notice.textContent=err.message;}
  }
  async function renderWebP(size){
    const out=document.createElement('canvas');
    out.width=size;out.height=Math.max(1,Math.round(canvas.height*size/canvas.width));
    const c=out.getContext('2d',{alpha:false});
    c.imageSmoothingQuality='high';c.drawImage(canvas,0,0,out.width,out.height);
    const result=await photoWebP(await new Promise(resolve=>out.toBlob(resolve,'image/webp',.86)));
    if(result.size>512*1024)throw Error('Hasil melebihi 512 KiB. Kurangi lebar foto.');
    return result;
  }
  async function save(){
    if(!bitmap||busy||apply.disabled)return;
    busy=true;controls.inert=canvas.inert=apply.disabled=$('#photoClose').disabled=true;
    notice.textContent='Menyiapkan salinan WebP…';
    try{
      const sizes=canvas.width>640?[canvas.width,640]:[canvas.width];
      const images=await Promise.all(sizes.map(renderWebP));
      if(!data.role){
        const group=$('#exports');
        group.replaceChildren();
        const name='foto-'+crypto.randomUUID().slice(0,8);
        images.forEach((img,i)=>group.append(download(img,name+'-'+sizes[i]+'w.webp')));
        dialog.close();show('Media');say('Unduh salinan WebP di bagian Siapkan WebP. Foto sumber tetap utuh.');
        group.scrollIntoView({block:'center'});return;
      }
      const r=await fetch('/photo',{method:'POST',headers:{'X-Studio':data.token,'Content-Type':'application/octet-stream'},
        body:new Blob(images)});
      const result=await r.json();
      if(!r.ok)throw Error(result.error);
      for(const img of result.files)data.media.push({...img,uses:[],private:true,thumbnail:img.path});
      const chosen=result.files[0].path;
      dialog.close();
      if(!target){
        $('#mediaType').value='';$('#query').value=chosen;render();say('Salinan privat tersimpan. Pilih pemakaian foto di bawah.');return;
      }
      if(target==='cover'){
        fields.coverImage.value=chosen;
        if(!original){
          fields.imageAlt.value=fields.caption.value=fields.imageCredit.value='';
          fields.illustration.checked=true;
        }
        fields.imageAlt.focus();
      }else{
        target.querySelector('[name=image]').value=chosen;
        target.querySelector('img').src='/'+chosen;
        if(!original)for(const k of ['alt','caption','credit'])target.querySelector('[name='+k+']').value='';
        target.querySelector('[name=alt]').focus();
      }
      changed();say('Salinan foto diterapkan. Periksa teks alternatif dan kredit, lalu simpan draf.');
    }catch(err){notice.textContent=err.message;}
    finally{busy=false;controls.inert=canvas.inert=apply.disabled=$('#photoClose').disabled=false;}
  }
  canvas.onpointerdown=e=>{
    if(!bitmap||busy)return;
    const rect=canvas.getBoundingClientRect();
    drag={x:e.clientX,y:e.clientY,u:+x.value,v:+y.value,rect};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||busy)return;
    if(box.dx>.5)x.value=drag.u-(e.clientX-drag.x)*box.w*1000/drag.rect.width/box.dx;
    if(box.dy>.5)y.value=drag.v-(e.clientY-drag.y)*box.h*1000/drag.rect.height/box.dy;
    draw();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  source.replaceChildren(new Option('Pilih foto…',''));
  for(const m of data.media)source.add(new Option(m.path.split('/').pop(),m.path));
  source.value=path;file.value='';
  file.onchange=()=>{if(file.files[0]){source.value='';loadPhoto(file.files[0]);}};
  source.onchange=()=>{file.value='';loadPhoto(source.value);};
  for(const field of [zoom,x,y,width,ratio])field.oninput=draw;
  $('#photoReset').onclick=reset;$('#photoClose').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault();};
  dialog.onclose=()=>{requestId++;bitmap?.close();bitmap=null;fallback();};
  apply.onclick=save;
  apply.textContent=!data.role?'Siapkan unduhan':target?'Simpan salinan & gunakan':'Simpan salinan privat';
  $('#photoTitle').textContent=target==='cover'?'Edit sampul':target?'Edit foto galeri':'Edit foto';
  fallback();reset();notice.textContent='Pilih foto dari perangkat atau Media.';
  dialog.showModal();
  if(path)loadPhoto(path);
}
