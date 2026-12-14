(() => {
  'use strict';

  const root = document.getElementById('latest-content');
  if (!root || typeof OxyGenCatalog === 'undefined') return;

  async function showLatest() {
    try {
      const rows = await OxyGenCatalog.load();
      const items = rows.filter(item => ['news', 'events', 'publications'].includes(item.kind))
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
