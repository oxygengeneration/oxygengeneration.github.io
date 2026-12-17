# OxyGen — website publik statis

## V2.6 · Editorial Studio

[Panduan pemula](CMS_USER_GUIDE.md) · [Konfigurasi backend](CMS_SETUP_GUIDE.md) · [Laporan dan tangkapan layar](LAPORAN_PENGEMBANGAN_V2.6.md)

[Buka Editorial Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/). Worker CMS terpisah dari GitHub Pages. Jangan sertakan cms/, tools/, tests/ atau paket privat dalam daftar berkas GitHub Pages.

[Rilis V2.5 dan bukti pengujian](FINAL_RELEASE_V2.5.md) · [Situs publik](https://oxygengeneration.github.io/)

Gunakan `development` untuk bekerja. Branch `main` hanya memuat berkas yang tercantum di [daftar publik](tools/pages-files.txt). Ikuti [panduan rilis](DEPLOYMENT_GUIDE.md) agar Studio dan pengujian tetap di luar Pages.

## OxyGen V2.5

Jalankan `node tools/studio.mjs` untuk [Editorial Studio lokal](http://127.0.0.1:5515/) dan `node tools/preview-insights.mjs` pada terminal lain untuk [pratinjau situs](http://127.0.0.1:5514/index.html). Gunakan Node 22.18 atau kompatibel dari root. Studio tidak diperlukan oleh GitHub Pages.

Artikel bersumber dari `articles/*.md`. Generator `node tools/build-insights.mjs` menghasilkan arsip, HTML, data/articles.json, RSS dan sitemap. Katalog layanan serta publikasi tetap di data/content.json. Simpan revisi privat di luar repo.

[Studio dan Media](EDITORIAL_STUDIO_GUIDE.md) · [CMS daring](CMS_SETUP_GUIDE.md) · [Search Console](GOOGLE_SEARCH_CONSOLE_GUIDE.md) · [Hasil V2.5](LAPORAN_PENGEMBANGAN_V2.5.md)

Versi untuk GitHub Pages atau Cloudflare Pages. Semua file harus berada di root publik, termasuk index.html. Tidak memerlukan build atau Python.

[Situs OxyGen](https://oxygengeneration.github.io/) diterbitkan dari [repositori GitHub](https://github.com/oxygengeneration/oxygengeneration.github.io), branch `main`, folder `/(root)`. Uji perubahan di `development` sebelum merge. Jika Worker Oxy AI digunakan, terapkan `worker/wrangler.toml` secara terpisah dengan `ALLOWED_ORIGINS` bernilai `https://oxygengeneration.github.io`.
Cloudflare Pages: buat proyek Pages Direct Upload, unggah ZIP atau folder. Untuk pembaruan otomatis dari GitHub pilih Git integration sejak awal, tanpa build command dan output directory menunjuk root.

Versi ini tidak memiliki backend/admin. Kontak membuka draf email, tidak menyimpan data. Tiga artikel yang berstatus perlu tinjau dihapus dari katalog publik; tetap ada di proyek lokal asli. Tinjau identitas, penawaran layanan, izin foto dan materi lain sebelum publikasi. Edit data/content.json untuk memperbarui katalog.
## Development

Website OxyGen terintegrasi dengan Visual Studio Code dan GitHub.

Untuk preview, buka `index.html` dengan Live Server pada folder proyek. Untuk QA dan alur persetujuan rilis, lihat [TESTING.md](TESTING.md) dan [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

Oxy AI tersedia di tombol mengambang dan `ai-assistant.html`. Untuk mode FAQ lokal atau konfigurasi provider opsional, lihat [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md).

| Yang ingin diubah | Lokasi |
|---|---|
| Logo dan favicon | `Logo-o2.png` dirujuk oleh header dan favicon. Pertahankan kedua logo dan perbarui referensi lintas halaman bila jalur tayang berubah. |
| Warna dan tipografi | Token V2.2 di `editorial.css`; komponen dasar di `style.css` dan `extra.css`. |
| Hero dan foto program | Hero dan kartu beranda di `index.html`, gambar program katalog di `data/content.json`. Ikuti [IMAGE_GUIDE.md](IMAGE_GUIDE.md). |
| Layanan, keahlian, portofolio, artikel, dan publikasi | `data/content.json` menggunakan `kind` serta `slug` untuk menentukan rute. Foto asli untuk portofolio tetap berada di `assets/`. |
| Kontak dan privasi | Draf email di `hub.js`, tautan kontak cadangan di HTML, kebijakan di `privacy.html`. |
| Metadata dan indeks | [SEO_GUIDE.md](SEO_GUIDE.md). |
