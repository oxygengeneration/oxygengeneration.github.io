export async function publishedArticles() {
  try {
    const response = await fetch(new URL('data/articles.json', import.meta.url), {
      cache:'no-store', signal:AbortSignal.timeout(4000)
    });
    if (!response.ok) return [];
    const entries = await response.json();
    return publicEntries(entries);
  } catch { return []; }
}

export function publicEntries(entries) {
  if(!Array.isArray(entries))return [];
  return entries.filter(a => a?.status === 'published' && !a.confidential && typeof a.slug === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)
      && a.path === 'insights/'+a.slug+'.html' && typeof a.title === 'string'
      && /^assets\/[\w/-]+\.(webp|avif|jpg|png)$/.test(a.coverImage)
      && typeof a.excerpt === 'string' && Array.isArray(a.tags) && a.tags.every(t=>typeof t==='string')).map(a => ({
      kind:'news', slug:a.slug, title:a.title, summary:a.excerpt, category:a.category, tags:a.tags,
      articlePath:a.path, minutes:a.minutes, program:a.program, date:a.datePublished,
      body:[a.author,a.program,...a.tags].join(' '), image:a.coverImage, imageAlt:a.imageAlt,
      imageIllustration:a.illustration!==false
    }));
}
