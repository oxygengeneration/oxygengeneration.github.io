# Panduan SEO OxyGen

Integrasi [GA4 Standard](GOOGLE_ANALYTICS_GUIDE.md) disiapkan secara lokal dengan persetujuan opsional. Konfigurasi akun, verifikasi Search Console dan persetujuan rilis merupakan langkah terpisah.

## V2.5

Generator memperbarui blok katalog untuk Oxy AI, layanan, keahlian dan publikasi yang disetujui serta blok Insights. Periksa daftar program statis secara manual apabila program berubah. Sitemap lokal berisi 32 URL. Halaman Hub membentuk data terstruktur dan canonical melalui JavaScript. Verifikasi render setelah rilis sesuai [panduan Search Console](GOOGLE_SEARCH_CONSOLE_GUIDE.md).

- Beranda, halaman Tentang, dan Privasi memakai title, deskripsi, serta canonical statis. Beranda menyertakan Open Graph, gambar berbagi WebP, favicon, dan data terstruktur Organization yang bersumber dari identitas proyek.
- Hub memasang metadata per halaman setelah render, termasuk canonical untuk rute yang layak diindeks. Pencarian, entri tidak ditemukan, serta halaman kosong atau portofolio arsip yang masih minim metadata memakai `noindex,follow` setelah render. Perayap yang tidak menjalankan JavaScript dapat menerima metadata generik hub. Pertimbangkan halaman statis untuk detail yang membutuhkan metadata berbagi atau pengindeksan paling andal. [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- Perbarui `sitemap.xml` bila ada rute publik stabil yang layak diindeks. Gunakan URL absolut resmi, escape ampersand sebagai `&amp;`, dan keluarkan hasil pencarian, halaman tanpa isi, URL kesalahan dan halaman 404. `robots.txt` mencantumkan sitemap dan mengecualikan folder suite dari crawling.
- Setelah deployment resmi, verifikasi properti URL prefix di Search Console, kirim sitemap, lalu gunakan pemeriksaan URL untuk beranda dan beberapa rute hub. Periksa HTML hasil render dan canonical yang dipilih Google. Langkah tersebut menunggu persetujuan rilis.
- Jika pemilik menyetujui Analytics, tentukan data yang diperlukan dan perbarui kebijakan privasi sebelum memasang ID properti yang nyata. V2.2 belum memasang analitik, ID rekaan, atau kredensial.
