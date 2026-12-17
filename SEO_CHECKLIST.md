# Daftar periksa SEO OxyGen

## Editor artikel

- [ ] Pastikan jalur konten tepat. Gunakan Insights untuk kegiatan dan edukasi, portal ilmiah untuk karya yang disetujui.
- [ ] Di Studio buka Artikel → Sunting. Isi judul, ringkasan, slug permanen, tag topik, sampul dan teks alternatif yang menjelaskan konteks gambar. Gunakan tanda hubung dan huruf kecil untuk slug.
- [ ] Judul SEO dan meta description bersifat opsional. Batas isian khusus adalah 90 dan 200 karakter. Ini batas editorial aplikasi. Jika kosong, judul artikel dengan akhiran OxyGen serta ringkasan akan dipakai.
- [ ] Periksa canonical otomatis di domain resmi. Jangan memakai URL pratinjau, parameter pelacakan atau domain lain. Slug artikel yang sudah terbit terkunci.
- [ ] Buka **SEO · Pratinjau Google dan media sosial**. Periksa cuplikan, foto, jumlah karakter, ejaan dan kesesuaian dengan H1. Pratinjau merupakan simulasi lokal.
- [ ] Periksa kredit dan izin gambar, data penulis, tanggal, rujukan dan persetujuan. Tandai profil terverifikasi hanya setelah redaksi memeriksa sumber dan izin. Jangan menyimpan dokumen verifikasi di repositori.
- [ ] Pastikan draf, identitas privat dan token tidak ditambahkan ke Git. Menyimpan draf tidak memperbarui situs.

## Pemeriksaan lokal sebelum rilis

Gunakan Node.js dan Chrome yang tersedia. Jalankan dari root proyek. Generator hanya untuk sumber yang sudah diizinkan terbit. Simpan perubahan lain sebelum menulis ulang keluaran.

```powershell
node tools/build-insights.mjs
node tools/build-research.mjs
node tools/build-insights.mjs --check
node tools/build-research.mjs --check
node tests/seo.mjs
node tests/seo-browser.mjs
node tests/insights-build.mjs
node tests/research.mjs
node cms/pack.mjs
node tests/cms.mjs
node tests/cms-browser.mjs
node tests/studio.mjs
node tests/studio-browser.mjs
node tests/analytics.mjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\verify.ps1 -Insights -Browser "C:\Program Files\Google\Chrome\Application\chrome.exe"
git diff --check
```

- [ ] Periksa bahwa setiap HTML publik dan asetnya masuk tools/pages-files.txt. Untuk artikel baru dari penerbitan manual, tambahkan jalur insights/slug.html ke manifest sebelum uji. Generator Insights memperbarui blok katalog dan artikel dalam sitemap, generator ilmiah memperbarui blok research.
- [ ] Periksa canonical, og:url, HTML sumber, ikon, H1 tunggal, tautan dan teks alternatif. Uji 404, hasil pencarian, halaman konsep dan login. Jangan blokir perayapan halaman publik yang memakai noindex untuk menyampaikan statusnya.
- [ ] Pastikan tidak ada peristiwa analitik sebelum persetujuan dan tidak ada pengiriman saat pengujian.
- [ ] Tinjau daftar perubahan dan izin rilis. Perubahan situs publik dan Worker memerlukan persetujuan sebelum diterapkan.

## Sesudah rilis yang disetujui

- [ ] Bandingkan berkas publik dengan hasil pengujian. Verifikasi robots.txt, sitemap.xml, berkas verifikasi, logo dan HTTP 200 untuk URL penting. Periksa halaman hilang mengembalikan 404.
- [ ] Periksa X-Robots-Tag di respons Worker setelah deployment Worker disetujui. Pastikan permintaan anonim tidak membaca state, draf atau aset privat.
- [ ] Uji contoh URL di [Rich Results Test](https://search.google.com/test/rich-results) dan [Schema Markup Validator](https://validator.schema.org/). Gunakan hanya halaman yang sudah publik. Periksa HTML yang dirender Google, khususnya detail katalog.
- [ ] Buka [panduan Search Console](SEO_STRATEGY.md). Catat perubahan canonical, cakupan pengindeksan, kueri merek dan Core Web Vitals. Gunakan layanan gratis tanpa aktivasi billing.
