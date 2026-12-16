# OxyGen V2.5 — Laporan pengembangan lokal

16 Desember 2026 · development · baseline a96e3f5

## Hasil

[Studio lokal](EDITORIAL_STUDIO_GUIDE.md) menangani pembuatan, penyuntingan, revisi privat, validasi, pratinjau dan ekspor artikel untuk ditinjau. Generator yang sama membaca Markdown dan metadata JSON. Studio tidak menulis ke articles/ atau menerbitkan berkas. Tidak ada sumber artikel atau foto asli yang diganti. Perubahan lokal terdahulu pada tiga kartu beranda, pengujian dan dokumentasi audit tetap dipertahankan.

Media Library membaca 64 gambar raster. Pemeriksaan SHA-256 atas 65 gambar termasuk ikon SVG tidak menemukan duplikat identik. Foto kamera lokal yang diabaikan Git tetap berada di komputer pengelola. Konversi berjalan di browser, tanpa mengunggah berkas. Jangan mengambil tangkapan layar Media ketika menampilkan materi privat.

[Repositori riset](hub.html?section=publications) memakai data/content.json dengan pencarian dan filter jenis, topik, tahun dan program. Katalog saat ini menyediakan satu checklist TXT yang sudah dipublikasikan. Detail mendukung penulis, abstrak, DOI, sumber HTTPS dan PDF lokal. Belum ada laporan, DOI atau PDF riset yang dapat diverifikasi. Kerangka ada di panduan Studio.

Sitemap lokal berisi 32 URL termasuk Oxy AI serta 11 detail tambahan. RSS berisi lima artikel. Open Graph dan data terstruktur diperluas. Metadata khusus Hub memerlukan JavaScript. Oxy AI lokal dan adapter Worker memakai ringkasan artikel publik yang sama. Provider nonaktif. Formulir konsultasi dan kemitraan memvalidasi data serta persetujuan sebelum menyiapkan email. Jalur email langsung tetap tersedia.

## Pratinjau

Di PowerShell dari root jalankan satu perintah per terminal. Gunakan jalur runtime yang tersedia pada komputer ini bila node belum ada di PATH.

```powershell
& 'C:\Program Files\Adobe\Adobe Photoshop 2026\node.exe' tools/studio.mjs
& 'C:\Program Files\Adobe\Adobe Photoshop 2026\node.exe' tools/preview-insights.mjs
```

[Dashboard](http://127.0.0.1:5515/) · [Beranda](http://127.0.0.1:5514/index.html) · [Publikasi](http://127.0.0.1:5514/hub.html?section=publications) · [Konsultasi](http://127.0.0.1:5514/hub.html?section=contact)

| Studio | Terang | Gelap |
|---|---|---|
| Desktop 1440 | [PNG](docs/v2.5-studio-1440-light.png) | [PNG](docs/v2.5-studio-1440-dark.png) |
| Ponsel 390 | [PNG](docs/v2.5-studio-390-light.png) | [PNG](docs/v2.5-studio-390-dark.png) |

## Bukti pengujian

- Build publik lima artikel, delapan contoh dan lima pratinjau review lokal. Uji generator dan Studio lulus. Dua build simulasi menghasilkan keluaran sama dan tidak mengubah indeks publik. Tidak ada berkas draf atau pratinjau di daftar Git terlacak.
- Uji Node memeriksa revisi terpisah, konflik, penolakan akses lintas origin, token salah, ukuran, traversal, URL berbahaya, SVG, escaping, persetujuan ekspor dan pencarian Oxy AI.
- Chrome headless meluluskan 120 pemeriksaan pada dua mode animasi. Pemeriksaan Studio langsung mencakup lebar 360, 390, 768, 1024, 1366, 1440 dan 1920, pratinjau artikel, penyimpanan sementara, pembacaan 64 aset, penolakan SVG dan dua turunan WebP.
- Simulasi 720 × 480 piksel CSS dengan skala perangkat 2× tidak menunjukkan luapan horizontal pada dashboard, beranda, publikasi dan konsultasi. Server situs mengembalikan 404 untuk jalur draf. Zoom browser manual 200%, perangkat fisik, pembaca layar, berbagi native dan pengiriman email belum diuji.
- 557 referensi lokal HTML dan CSS diperiksa tanpa target hilang. Pemindaian pola rahasia umum tidak menemukan kecocokan dalam sumber yang diperiksa. Ini bukan audit keamanan menyeluruh. Lihat [pengujian](TESTING.md).

## Berkas pekerjaan

| Kelompok | Berkas |
|---|---|
| Studio | tools/studio.mjs, tools/studio.view, tools/studio.css, tools/studio.js, tools/article.mjs |
| Generator dan pratinjau | tools/publications.mjs, tools/build-insights.mjs, tools/layouts.mjs, tools/markdown.mjs, tools/preview-insights.mjs |
| Situs dan SEO | about.html, ai-assistant.html, privacy.html, insights.html, sitemap.xml, home.js, editorial.css |
| Katalog dan formulir | data/content.json, catalog.js, hub.js |
| Oxy AI | article-index.js, oxy-knowledge.js, worker/assistant.js |
| Pengujian | tests/studio-browser.mjs, tests/studio.mjs, tests/insights-build.mjs, tests/verify.js, docs/v2.5-studio-*.png |
| Dokumentasi | README, ROADMAP, CHANGELOG, TESTING, ARTICLE_PUBLISHING_GUIDE, EDITORIAL_STUDIO_GUIDE, IMAGE_GUIDE, IMAGE_CREDITS, PHOTO_MAPPING, SEO_GUIDE, GOOGLE_SEARCH_CONSOLE_GUIDE, CMS_SETUP_GUIDE, AI_SETUP_GUIDE, DEPLOYMENT_GUIDE dan laporan ini dalam format Markdown |

## Produksi dan persetujuan

Pembaruan 16 Desember 2026. Setelah sinkronisasi ke `42a6b55`, pemilik menyetujui commit, push, merge dan deployment GitHub Pages V2.5. Catatan berikut menggambarkan kondisi sebelum persetujuan.

Development lokal sudah sejajar dengan main 42a6b55. Berkas Search Console dari ce86e22 dan integrasi GA4 tetap tersedia. [Audit produksi](AUDIT_WEBSITE.md) adalah catatan historis. Perubahan V2.5 hanya ada di ruang kerja lokal.

Berkas verifikasi Google di root dan spesifikasi pemilik di assets tidak diubah. Verifikasi identitas properti dan periksa daftar berkas sebelum staging. Jangan sertakan draf, sumber kamera privat, berkas konfigurasi rahasia atau materi tanpa izin. Tinjau ekspor dan keluaran, lalu minta persetujuan pemilik secara terpisah untuk commit, push, merge dan deployment. Ulangi pemeriksaan URL, foto dan metadata di produksi setelah rilis.

[Search Console](GOOGLE_SEARCH_CONSOLE_GUIDE.md) memerlukan tindakan pemilik. [CMS daring](CMS_SETUP_GUIDE.md) menunggu autentikasi dan tinjauan akses. [Worker](AI_SETUP_GUIDE.md) memerlukan konfigurasi endpoint, Turnstile, secret dan persetujuan deployment terpisah dalam batas layanan gratis. Tidak ada pemasangan dependensi, aktivasi layanan berbayar atau perubahan akun.
