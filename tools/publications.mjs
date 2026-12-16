import {openSync,closeSync,readSync,statSync} from 'node:fs';
import {asset,check,https} from './markdown.mjs';

export const types=['Laporan','Modul','Artikel ilmiah','Panduan','Policy brief','Template'];
export const fields=['slug','title','category','topic','year','program','author','summary','abstract','body','doi','sourceUrl','url'];

export function documentFile(file){
  asset(file,/^resources\/[\w/-]+\.(pdf|txt)$/);
  const stat=statSync(file);
  check(stat.isFile() && stat.size>0,'Dokumen kosong atau bukan berkas');
  if(file.endsWith('.pdf')){
    const fd=openSync(file,'r');
    try{
      const header=Buffer.alloc(5), end=Buffer.alloc(Math.min(1024,stat.size));
      readSync(fd,header,0,5,0);
      readSync(fd,end,0,end.length,stat.size-end.length);
      check(header.toString()==='%PDF-' && end.includes('%%EOF'),'Periksa format dan akhir PDF');
    }finally{closeSync(fd);}
  }
  return stat.size;
}

export function validatePublication(p){
  check(p?.kind==='publications' && p.approved===true && !p.confidential &&
    (!p.status||p.status==='published'),'Publikasi belum disetujui');
  for(const key of fields)check(!(key in p)||typeof p[key]==='string','Periksa '+key);
  check(p.slug && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug),'Slug publikasi tidak valid');
  check(p.title?.trim() && p.summary?.trim() && types.includes(p.category),'Lengkapi judul, jenis dan ringkasan');
  if(p.year)check(/^\d{4}$/.test(p.year) && Number(p.year)<=new Date(Date.now()+7*3600000).getUTCFullYear(),'Tahun publikasi tidak valid');
  if(p.doi)check(/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(p.doi),'DOI tidak valid');
  if(p.sourceUrl)https(p.sourceUrl);
  if(p.url)documentFile(p.url);
  return p;
}
