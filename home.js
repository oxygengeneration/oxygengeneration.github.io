(() => {
 const root=document.getElementById('latest-content'); if(!root)return;
 async function start(){try{
 const r=await fetch('data/content.json',{cache:'no-store'});if(!r.ok)throw Error();const rows=await r.json();
 const items=rows.filter(i=>['news','events','publications'].includes(i.kind)).slice().reverse().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,3);
 root.replaceChildren();for(const i of items){const a=document.createElement('a');a.className='feature-card';a.href='hub.html?section='+encodeURIComponent(i.kind)+'&item='+encodeURIComponent(i.slug);
 for(const [tag,cls,txt] of [['span','feature-num',i.category||i.kind],['h3','',i.title],['p','',i.summary||''],['span','small',i.status||''],['span','text-link','Baca selengkapnya →']]){const n=document.createElement(tag);n.className=cls;n.textContent=txt;a.append(n)}root.append(a)}if(!items.length)root.textContent='Belum ada konten terbaru.';
 }catch{root.textContent='Konten belum dapat dimuat. Silakan muat ulang halaman.'}}start();})();