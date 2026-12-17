(() => {
  'use strict';

  const root = document.getElementById('latest-content');
  if (!root || typeof OxyGenCatalog === 'undefined') return;

  async function showLatest() {
    try {
      const rows = await OxyGenCatalog.load();
      const programs=rows.filter(row=>row.kind==='programs').length;
      const published=rows.filter(row=>row.articlePath).length;
      if(programs)document.getElementById('impact-programs').textContent=programs;
      if(published)document.getElementById('impact-articles').textContent=published;
      let articles = rows.filter(item => item.articlePath && item.slug !== 'alat-pirolisis').slice(0, 3);
      const latest = document.getElementById('latest-articles');
      if (!articles.length && latest && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
        try {
          const response = await fetch('preview-activities/articles.json',{cache:'no-store'});
          if (response.ok) {
            const reviews = await response.json();
            articles = reviews.filter(a => a.slug !== 'alat-pirolisis' && a.status==='review' && /^[a-z0-9-]+$/.test(a.slug)
              && a.path==='preview-activities/'+a.slug+'.html').slice(0,3)
              .map(a=>({...a,articlePath:a.path,date:a.datePublished,image:a.coverImage,summary:a.excerpt}));
            if (articles.length) {
              latest.querySelector('a').href='preview-activities/index.html';
              latest.querySelector('a').textContent='Semua kegiatan →';
              latest.querySelector('h2').insertAdjacentHTML('beforebegin','<span class="section-label">Pratinjau lokal</span>');
            }
          }
        } catch { /* Pratinjau lokal bersifat opsional. */ }
      }
      if (articles.length && latest) {
        latest.hidden = false;
        for (const item of articles) {
          const card = document.createElement('a');
          card.href = item.articlePath;
          card.className = 'feature-card';
          const image = new Image(640,480);
          if (/-\d+w\.webp$/.test(item.image) && Number(item.image.match(/-(\d+)w\.webp$/)[1])>640) {
            const width = item.image.match(/-(\d+w)\.webp$/)[1];
            image.srcset = item.image.replace(width,'640w')+' 640w, '+item.image+' '+width;
            image.sizes = '(max-width:640px) 100vw, min(32vw, 420px)';
          }
          image.loading = 'lazy';
          image.alt = item.imageAlt;
          image.src = item.image;
          card.append(image);
          const copy = document.createElement('div');
          card.append(copy);

          for (const [tag,value] of [['small',(item.imageIllustration?'Foto ilustrasi · ':'')+item.category],['h3',item.title],['p',item.summary]]) {
            const field = document.createElement(tag);
            field.textContent = value;
            copy.append(field);
          }
          const more=document.createElement('span');
          more.className='text-link';
          more.textContent='Baca selengkapnya →';
          if (item.date) {
            const time = document.createElement('time');
            time.dateTime = item.date;
            time.textContent = new Date(item.date).toLocaleDateString('id-ID',{dateStyle:'long',timeZone:'UTC'});
            if (Number.isInteger(item.minutes) && item.minutes > 0) time.textContent += ' · '+item.minutes+' menit baca';
            copy.append(time);
          }
          copy.append(more);
          latest.querySelector('.activity-list').append(card);
        }
      }
      const items = rows.filter(item => ['news', 'events', 'publications'].includes(item.kind))
        .filter(item => !item.articlePath)
        .reverse()
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
        .slice(0, 3);
      if (!items.length) {
        root.textContent = 'Belum ada artikel, agenda, atau publikasi untuk ditampilkan.';
        return;
      }

      root.replaceChildren();
      for (const item of items) {
        const card = document.createElement('a');
        card.className = 'feature-card';
        card.href = 'hub.html?section=' + encodeURIComponent(item.kind) +
          '&item=' + encodeURIComponent(item.slug);
        const fields = [
          ['span', 'feature-num', item.category || item.kind],
          ['h3', '', item.title],
          ['p', '', item.summary],
          ['span', 'small', item.status],
          ['span', 'text-link', 'Baca selengkapnya →']
        ];
        for (const [tag, className, value] of fields) {
          if (!value) continue;
          const field = document.createElement(tag);
          field.className = className;
          field.textContent = value;
          card.append(field);
        }
        root.append(card);
      }
    } catch (error) {
      root.textContent = error.message;
    }
  }

  showLatest();
})();
