# Audit SEO Oxygen Generation

Tanggal penyelesaian 17 Desember 2026. Lingkup mencakup situs GitHub Pages, generator statis, Editorial Studio lokal dan kode Worker. Perubahan diuji di development dan dirilis setelah persetujuan. Pemeriksaan produksi setelah rilis 0206881 mengonfirmasi 22 berkas yang berubah, logo, robots.txt dan HTML verifikasi sesuai. Semua 34 URL sitemap merespons sukses. Worker menyertakan noindex pada login dan respons 401 untuk akses anonim ke state, studio.js dan review. Pengujian sesi pengguna dilakukan di simulasi lokal.

## Temuan dan tindakan

| Area | Hasil pemeriksaan | Tindakan |
|---|---|---|
| Situs sebelum perubahan | Semua 33 URL sitemap yang diperiksa melalui HTTP merespons sukses. Ada 22 rute katalog berparameter. robots.txt, sitemap.xml, logo dan HTML verifikasi Google merespons 200. | Pertahankan host https://oxygengeneration.github.io/ dan file googlededab6a1f876714f.html. Status HTTP tidak membuktikan pengindeksan. |
| Nama situs | Sebelumnya judul memulai dengan OxyGen dan profil organisasi menggunakan variasi Movement. | Gunakan Oxygen Generation sebagai nama utama, OxyGen sebagai nama singkat dan variasi yang diberikan sebagai alternateName. Teks pengantar, profil, footer, Open Graph dan JSON-LD diselaraskan. |
| Perayapan | Artikel terbaru di beranda dibuat oleh JavaScript. Detail katalog berbagi satu dokumen hub.html. | Tambah topik.html, tautan HTML dari Tentang, footer, Insights dan portal serta akses tanpa skrip. Pertahankan artikel mandiri. Hub masih memerlukan render JavaScript untuk judul dan canonical detail. |
| Sitemap lokal | 34 URL unik termasuk topik baru, 12 statis dan 22 berparameter. | Generator mempertahankan blok masing-masing. Tidak ada draf, dashboard, artikel konsep, 404 atau hasil pencarian dalam sitemap. robots.txt mengizinkan publik dan mengecualikan /tests/. |
| Metadata | Tiga konsep memiliki deskripsi identik pada audit awal. Navigasi dropdown menggunakan heading sebelum konten. | Perjelas deskripsi per konsep dan ganti heading navigasi dengan label bergaya sama. Satu H1 per dokumen pembaca. Ikon menggunakan Logo-o2.png. |
| Gambar dan tautan | Teks alternatif foto artikel berasal dari metadata. Logo bersebelahan dengan teks merek dan salinan galeri dekoratif memakai alt kosong. | Periksa atribut alt, teks wajib pada foto artikel, ukuran gambar dan tautan internal. Varian hero baru menggunakan foto berlisensi yang sama. |
| CMS | Slug, tag dan teks alternatif sudah tersedia. | Tambah judul SEO, deskripsi, canonical otomatis yang divalidasi, pratinjau lokal Google dan sosial, validasi generator serta header noindex untuk Studio dan Worker. Draf tetap privat. |
| Analitik | Google Analytics dan persetujuan sudah terpasang. | Tambah daftar izin eksplisit untuk topik.html. Pengujian Chrome mensimulasikan Analytics tanpa mengirim event ke properti sebenarnya. |

## Data terstruktur

- Organization, WebSite dan WebPage memakai pengenal yang terhubung di beranda. Logo resmi berasal dari aset situs. Tidak ada akun sosial yang dapat dikonfirmasi dari sumber proyek. Properti sameAs organisasi dihilangkan hingga ada konfirmasi pengelola.
- AboutPage dan CollectionPage menjelaskan halaman profil dan koleksi. BreadcrumbList mencakup halaman sekunder dan jalur katalog yang layak diindeks. Article dipakai untuk lima artikel kegiatan yang diterbitkan oleh organisasi.
- Person pada artikel membutuhkan authorType Person dan authorVerified bernilai true dari redaksi dalam sumber terverifikasi. Tidak ada profil pribadi yang ditambahkan. Untuk karya ilmiah, verifiedAuthors berisi nilai boolean sesuai urutan penulis. Hanya sertakan ORCID yang sudah diperiksa dan diizinkan.
- ScholarlyArticle hanya dihasilkan dari karya ilmiah yang memenuhi syarat publikasi. Data ilmiah resmi masih kosong. Halaman konsep tetap noindex, tanpa metadata artikel ilmiah atau DOI rekaan. Uji sintetis dilakukan di memori.

Rujukan teknis meliputi [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization), [nama situs](https://developers.google.com/search/docs/appearance/site-names), [artikel](https://developers.google.com/search/docs/appearance/structured-data/article), [breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [ScholarlyArticle](https://schema.org/ScholarlyArticle) dan [kontrol indeks](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).

## Pengujian lokal

- tests/seo.mjs memeriksa 17 dokumen HTML pembaca, 649 kemunculan tautan dan sumber internal, manifest publik, canonical, ikon, judul, deskripsi, H1 dan struktur JSON-LD. Frame teknis analitik diperiksa terpisah untuk noindex. Tidak ditemukan referensi internal hilang dalam pemeriksaan ini.
- tests/seo-browser.mjs menjalankan Chrome dengan server lokal dan daftar berkas Pages. Semua 22 rute katalog pada sitemap memiliki judul dan deskripsi unik, satu H1 serta breadcrumb yang sesuai dengan canonical. Metadata unik bergantung pada keberhasilan JavaScript.
- Pengujian CMS dengan basis data simulasi memeriksa penolakan canonical eksternal, metadata terlalu panjang, header antiindeks dan kelangsungan data SEO hingga paket publikasi. Chrome menguji pratinjau Studio. Pengujian GA4 mencakup 14 halaman dan 11 jenis event.
- Uji struktur lokal tidak menggantikan pemeriksaan Google. Belum ada pengujian hasil kaya untuk versi baru di URL publik, laporan indeks aktual, data posisi, klik, impresi, CTR, atau pengukuran lapangan. Tautan eksternal tidak seluruhnya diperiksa.

## Performa

Varian WebP 640 × 360 berukuran 51.768 byte. Varian 960 × 540 berukuran 181.484 byte. Pada lebar 390 piksel dan DPR 1, penghematan berkas utama sekitar 71,5%. Preload dan srcset memakai kandidat yang sama. Font utama lokal diprioritaskan. Menu cadangan semula menggeser konten saat JavaScript aktif. Tautan Menu kini menuju navigasi cadangan sebelum footer jika skrip gagal.

| Chrome lokal, DPR 1 | Kandidat hero | Permintaan hero | LCP sampel | Jumlah skor pergeseran awal |
|---|---|---|---|---|
| 390 px | 640w | 1 | 760 ms | 0,0021 |
| 1440 px | 960w | 1 | 576 ms | 0,00004 |

Satu sampel setelah perbaikan, cache dinonaktifkan, tanpa simulasi jaringan seluler, diamati hingga sekitar satu detik setelah halaman siap dan LCP terdeteksi. Waktu dapat berubah. Angka pergeseran menjumlahkan entri tanpa input terbaru dalam jendela uji, bukan CLS resmi sepanjang sesi. INP belum diukur. Pantau [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals) pada persentil ke-75 secara terpisah untuk ponsel dan desktop ketika tersedia data pengguna nyata. Sasaran baik adalah LCP hingga 2,5 detik, INP hingga 200 ms dan CLS hingga 0,1.

## Tindak lanjut

Ikuti [daftar periksa](SEO_CHECKLIST.md) dan [panduan pemantauan](SEO_STRATEGY.md) sesudah persetujuan rilis. Jangan mengirim draf ke validator publik. Tidak ada biaya, pembelian tautan, penambahan dependensi, konfigurasi akun atau aktivasi layanan.
