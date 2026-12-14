export const formats = {
  education: ['Artikel edukasi','Artikel & Edukasi','Pertanyaan pembuka','Penjelasan dan contoh','Latihan mandiri'],
  research: ['Riset','Research & Innovation','Pertanyaan riset','Metode dan sumber data','Hasil','Keterbatasan','Implikasi'],
  report: ['Laporan','Publikasi & Laporan','Ringkasan','Cakupan dan periode','Temuan terverifikasi','Versi dan lisensi dokumen'],
  news: ['Berita','Berita OxyGen','Informasi utama','Waktu dan tempat','Narahubung resmi'],
  field: ['Esai foto','Field Stories','Pembuka lapangan','Rangkaian foto','Catatan lokasi dan izin','Refleksi'],
  opinion: ['Perspektif','Perspektif','Sudut pandang','Bukti pendukung','Pandangan lain','Kesimpulan dan pengungkapan kepentingan']
};
export function skeleton(type,slug) {
  if(!Object.hasOwn(formats,type) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug||'') || slug==='index')
    throw new Error('Format atau slug tidak valid');
  const [,category,...sections] = formats[type];
  const metadata = {status:'draft',confidential:true,template:type,title:'',slug,excerpt:'',category,tags:[],
    author:'',bio:'',reviewer:null,datePublished:'',dateModified:'',coverImage:'',imageAlt:'',
    imageCredit:'',caption:'',program:'',references:[],featured:false,downloadUrl:null};
  return '---\n'+JSON.stringify(metadata,null,2)+'\n---\n\n'+sections.map(s=>'## '+s).join('\n\n')+'\n';
}
