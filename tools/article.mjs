import {documentFile} from './publications.mjs';
import {check, markdown, asset, https} from './markdown.mjs';
import {formats} from './templates.mjs';
import {readFileSync,existsSync} from 'node:fs';
const read = p => readFileSync(p,'utf8').replace(/^\uFEFF/,'');
export const categories = ['Artikel & Edukasi','Research & Innovation','Publikasi & Laporan','Berita OxyGen','Field Stories','Community Stories','Perspektif','Environmental Guides'];
export const programs = Object.fromEntries(JSON.parse(read('data/content.json')).filter(x=>x.kind==='programs').map(x=>[x.slug,x.title]));
const templates = Object.keys(formats);
const text = x => typeof x==='string' && x.trim();
const date = x => /^\d{4}-\d\d-\d\d$/.test(x) && new Date(x).toISOString().slice(0,10)===x;

import {validateSEO} from './seo.mjs';
export function parseArticle(raw,file,{review=false,demo=false,folder='insights/'}={}) {
  const match = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(raw.replaceAll('\r',''));
  check(match,'Metadata JSON diperlukan: '+file);
  const a = JSON.parse(match[1]);
  if (a.status==='draft') throw new Error('Pindahkan draft ke luar repositori sebelum build: '+file);
  check(a.status===(review?'review':demo?'demo':'published'), 'Status tidak cocok: '+file);
  check(a.confidential===false || (a.confidential===undefined && demo),
    'Naskah rahasia atau riset belum ditinjau: '+file);
  check(text(a.slug) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) && file===a.slug+'.md' && a.slug!=='index','Slug tidak valid: '+file);
  validateSEO(a);
  check(['title','excerpt','imageCredit','imageAlt','caption'].every(k=>text(a[k])) && (demo || (text(a.author)&&text(a.bio))), 'Lengkapi metadata '+file);
  check(categories.includes(a.category) && text(a.program) && Object.hasOwn(programs,a.program) && templates.includes(a.template),'Taksonomi '+file);
  check(review && a.datePublished==='' && a.dateModified==='' || date(a.datePublished)&&date(a.dateModified)&&a.dateModified>=a.datePublished,'Tanggal '+file);
  check(demo || a.dateModified <= new Date(Date.now()+7*3600000).toISOString().slice(0,10),'Tanggal mendatang '+file);
  check(Array.isArray(a.tags)&&a.tags.length&&a.tags.every(text)&&typeof a.featured==='boolean'&&Array.isArray(a.references),'Tag/rujukan '+file);
  check(!a.reviewer||text(a.reviewer),'Reviewer '+file);
  check(!a.authorType||['Person','Organization'].includes(a.authorType),'Jenis penulis tidak valid');
  asset(a.coverImage);
  const variant=/^assets\/insights\/[\w-]+-(\d+)w\.webp$/.exec(a.coverImage);
  if(variant && Number(variant[1])>640) check(existsSync(a.coverImage.replace(/-\d+w\.webp$/,'-640w.webp')),'Varian 640w belum tersedia');
  check(a.illustration===undefined || typeof a.illustration==='boolean','Jenis foto '+file);
  if(a.gallery!==undefined) {
    check(Array.isArray(a.gallery),'Format galeri '+file);
    for(const g of a.gallery) {
      asset(g.image);
      check([g.alt,g.caption,g.credit].every(text),'Metadata galeri '+file);
    }
  }
  if(a.downloadUrl){
    check(typeof a.downloadUrl==='string' && a.downloadUrl.endsWith('.pdf'),'Dokumen artikel harus berupa PDF lokal');
    documentFile(a.downloadUrl);
  }
  for(const ref of a.references) {
    check(text(ref.title) && (ref.url||ref.doi),'Judul dan tautan referensi');
    if(ref.url) https(ref.url);
    if(ref.doi) check(/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(ref.doi),'DOI tidak valid');
  }
  if(a.template==='research') check(a.references.length,'Riset memerlukan referensi');
  return {...a,...markdown(match[2],'../'),path:folder+a.slug+'.html',programName:programs[a.program]};
}
