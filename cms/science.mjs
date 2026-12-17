export const transitions={
  Baru:['Pengajuan','Skrining'],Pengajuan:['Skrining'],Skrining:['Telaah','Tolak'],
  Telaah:['Revisi','Terima','Tolak'],Revisi:['Skrining'],Terima:['Penyuntingan'],
  Penyuntingan:['Terbit'],Terbit:['Arsip'],Arsip:[],Tolak:[]
};
export function nextReview({code,step,note,revision,clear,meta={}},history){
  function check(ok,msg){if(!ok)throw Object.assign(Error(msg),{status:400})}
  check(typeof code==='string'&&/^[A-Z0-9][A-Z0-9-]{2,30}$/.test(code),'Periksa kode naskah');
  check(history.length===revision,'Muat ulang untuk melihat catatan terbaru');
  check(typeof step==='string'&&transitions[history.at(-1)?.step||'Baru'].includes(step),'Tahap tidak sesuai');
  check(step!=='Telaah'||clear===true,'Konfirmasi bebas konflik diperlukan');
  check(typeof note==='string'&&note.trim()&&note.length<=2000,'Isi catatan hingga 2000 karakter');
  const fields=['title','authors','affiliation','year','references','citation','license','abstract','keywords','document','volume','issue','doi'];
  check(meta&&typeof meta==='object'&&!Array.isArray(meta)&&Object.entries(meta).every(([key,value])=>
    fields.includes(key)&&typeof value==='string'&&value.length<=(['references','abstract'].includes(key)?4000:300)),'Periksa metadata');
  if(meta.year)check(/^\d{4}$/.test(meta.year),'Periksa tahun');
  if(meta.doi)check(/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(meta.doi),'Periksa DOI');
  if(step==='Pengajuan')check(meta.title?.trim()&&meta.authors?.trim(),'Lengkapi judul dan penulis');
  if(step==='Terbit')check(['title','authors','volume','issue'].every(k=>meta[k]?.trim()),'Lengkapi judul, penulis, volume dan edisi');
  return {code,step,note:note.trim(),clear:step==='Telaah',date:new Date().toISOString(),meta};
}
