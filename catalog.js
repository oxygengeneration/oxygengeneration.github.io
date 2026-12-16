const OxyGenCatalog = (() => {
  'use strict';

  const kinds = new Set([
    'services', 'expertise', 'programs', 'projects', 'news', 'events',
    'publications', 'team', 'careers', 'impact'
  ]);
  const optionalStrings = ['category', 'summary', 'body', 'status', 'date', 'image', 'imageAlt', 'url', 'focusTitle', 'topic', 'year', 'program', 'author', 'abstract', 'doi', 'sourceUrl'];
  const formatError = 'Format katalog tidak valid. Hubungi OxyGen jika masalah berlanjut.';

  function validate(data) {
    if (!Array.isArray(data)) throw new Error(formatError);

    const keys = new Set();
    for (const item of data) {
      if (!item || typeof item !== 'object' || Array.isArray(item) || !kinds.has(item.kind) ||
          typeof item.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) ||
          typeof item.title !== 'string' || !item.title.trim() ||
          optionalStrings.some(key => Object.hasOwn(item, key) && typeof item[key] !== 'string') ||
          ('focus' in item && (!Array.isArray(item.focus) || item.focus.some(pair =>
            !Array.isArray(pair) || pair.length !== 2 || pair.some(value => typeof value !== 'string')))) ||
          (('imageWidth' in item || 'imageHeight' in item) &&
            ![item.imageWidth, item.imageHeight].every(size => Number.isInteger(size) && size > 0)) ||
          (Object.hasOwn(item, 'imageIllustration') && typeof item.imageIllustration !== 'boolean')) {
        throw new Error(formatError);
      }

      if(item.confidential || ['draft','review','demo'].includes(item.status))throw new Error(formatError);
      if (item.kind==='publications') {
        if (item.approved!==true || (item.year&&!/^\d{4}$/.test(item.year)) ||
            (item.doi&&!/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(item.doi)) ||
            (item.url&&!/^resources\/[\w/-]+\.(pdf|txt)$/.test(item.url))) throw new Error(formatError);
        if(item.sourceUrl){
          const source=new URL(item.sourceUrl);
          if(source.protocol!=='https:'||source.username||source.password)throw new Error(formatError);
        }
      }
      const key = item.kind + '/' + item.slug;
      if (keys.has(key)) throw new Error(formatError);
      keys.add(key);
    }
    return data;
  }

  async function load() {
    let response;
    try {
      response = await fetch('data/content.json', {cache: 'no-store'});
    } catch {
      throw new Error('Katalog tidak dapat diakses. Periksa koneksi atau buka situs melalui server HTTP, lalu muat ulang.');
    }
    if (!response.ok) {
      throw new Error('Server gagal mengirim katalog. Silakan muat ulang beberapa saat lagi.');
    }
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Data katalog kosong atau tidak dapat dibaca. Hubungi OxyGen jika masalah berlanjut.');
    }
    const rows = validate(data);
    try {
      const {publishedArticles} = await import('./article-index.js');
      return rows.concat(await publishedArticles());
    } catch { return rows; }
  }

  return {load, validate};
})();
