export const maxQuestionLength = 500;

function faq(id, terms, href, idText, enText) {
  return {id, terms, href, text: {id: idText, en: enText}};
}

const entries = [
  faq('about', 'tentang oxyai siapa organisasi misi visi movement organization mission vision about', 'about.html',
    'OxyGen (Oxygen Generation Movement) menghubungkan edukasi, aksi komunitas, dan riset lingkungan melalui pendekatan Learn, React, Restore.',
    'OxyGen (Oxygen Generation Movement) connects environmental education, community action, and research through its Learn, React, Restore approach.'),
  faq('programs', 'program programnya programs offerings tiga', 'hub.html?section=programs',
    'OxyGen memiliki tiga program: OxyGen Academy untuk edukasi lingkungan, Oxygen Reaction untuk aksi komunitas, dan OxyGen Lab untuk eksperimen, sains warga, dan observasi data.',
    'OxyGen has three programs: OxyGen Academy for environmental education, Oxygen Reaction for community action, and OxyGen Lab for experiments, citizen science, and data observation.'),
  faq('contact', 'kontak contact email konsultasi consultation hubungi kolaborasi kemitraan partnership collaborate', 'hub.html?section=contact',
    'Konsultasi dan kolaborasi dapat dibahas melalui oxygenreactiono2@gmail.com. Halaman kontak membuka draf email yang Anda kirim sendiri.',
    'For consultations and collaborations, contact oxygenreactiono2@gmail.com. The contact page opens an email draft for you to send.'),
  faq('volunteer', 'relawan volunteer volunteering career karier karir magang internship jobs lowongan daftar join', 'hub.html?section=careers',
    'Buka halaman Relawan & karier untuk menyampaikan minat melalui email. Periksa halaman itu untuk informasi lowongan yang dipublikasikan.',
    'Visit Careers & Volunteers to express your interest by email. Check that page for any published openings.'),
  faq('checklist', 'checklist template publikasi publications unduh download action planning perencanaan', 'hub.html?section=publications&item=checklist',
    'OxyGen menyediakan checklist rancangan untuk perencanaan aksi lingkungan. Tautan publikasi menyediakan file TXT.',
    'OxyGen offers a draft checklist for planning environmental action. The publication page links to the TXT file.'),
  faq('finder', 'finder assessment rekomendasi recommendation recommend pengukuran', 'hub.html?section=assessment',
    'Action Finder memberi rekomendasi awal berdasarkan tujuan, jenis organisasi, dan tahap program. Hasilnya bisa diunduh sebagai file TXT.',
    'Action Finder suggests an initial next step based on your goal, organization type, and program stage. You can download the result as a TXT file.'),
  faq('impact', 'dampak impact indikator indicators outcomes', 'hub.html?section=impact',
    'Pengelola OxyGen melaporkan lebih dari 300 partisipan dan lebih dari 20 acara. Kerangka dampak mencakup partisipasi, aksi, perilaku, dan lingkungan. Laporan tahunan resmi belum tersedia.',
    'OxyGen reports more than 300 participants and over 20 events. The framework covers participation, action, behavior, and environmental indicators. An official annual report is not yet available.'),
  faq('services', 'layanan services service penawaran', 'hub.html?section=services',
    'Katalog layanan meliputi konsultasi, riset, pelatihan, pengembangan kampanye, keterlibatan komunitas, dan pelaporan dampak.',
    'The service catalogue covers consulting, research, training, campaign development, community engagement, and impact reporting.')
];

const stopWords = new Set('oxyGen oxygen apa saja untuk how what the can are where when is you your dan dari yang itu bisa please with ini'.toLowerCase().split(' '));
const unsupported = /\b(statistik|statistics|berapa|persentase|percentage|regulasi|regulations?|undang[- ]undang|legislation|laws?|jurnal|journals?|doi|citations?|references?|referensi)\b/i;
const kinds = new Set(['services', 'expertise', 'programs', 'projects', 'news', 'events', 'publications']);
const slugFormat = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function words(value) {
  return new Set((value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(word => word.length > 2 && !stopWords.has(word)));
}

export function searchKnowledge(question, catalog = []) {
  if (unsupported.test(question)) return [];
  if (/^(?:apa itu|what is|who is|siapa|tentang|about)?\s*oxygen[?.!\s]*$/i.test(question.trim())) {
    return [entries[0]];
  }
  const query = words(question);
  const catalogEntries = (Array.isArray(catalog) ? catalog : []).filter(item =>
    item && !item.confidential && (!item.status || !['draft','review','demo'].includes(item.status)) &&
    (item.kind!=='publications'||item.approved===true) && kinds.has(item.kind) && typeof item.slug === 'string' && slugFormat.test(item.slug) &&
    typeof item.title === 'string' && typeof item.summary === 'string'
  ).map(item => ({
    id: item.kind + ':' + item.slug,
    summaryTerms: item.articlePath || item.kind==='publications' ? item.summary : '',
    terms: [item.title,item.slug,item.topic,item.program,...(Array.isArray(item.tags)?item.tags:[])].join(' ') + ' ' + (typeof item.category === 'string' ? item.category : ''),
    href: item.kind === 'news' && item.articlePath === 'insights/'+item.slug+'.html'
      ? item.articlePath : 'hub.html?section=' + item.kind + '&item=' + item.slug,
    text: {
      id: item.title + ' — ' + item.summary,
      en: 'The OxyGen catalogue lists “' + item.title + '”. Open the official entry for its description in Indonesian.'
    }
  }));
  return [...entries, ...catalogEntries].map(entry => {
    const terms = words(entry.terms);
    const summary = words(entry.summaryTerms || '');
    const score = [...query].reduce((total,word)=>total+(terms.has(word)?4:summary.has(word)?1:0),0);
    return {entry, score};
  }).filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(result => result.entry);
}

export function publicAnswer(entry, language) {
  return entry ? {text: entry.text[language], href: entry.href} : {
    text: language === 'en'
      ? 'I could not verify an answer in the OxyGen knowledge base. Please check the official catalogue or contact OxyGen.'
      : 'Saya belum menemukan jawaban terverifikasi dalam basis pengetahuan OxyGen. Silakan periksa katalog resmi atau hubungi OxyGen.',
    href: 'hub.html?section=search'
  };
}
