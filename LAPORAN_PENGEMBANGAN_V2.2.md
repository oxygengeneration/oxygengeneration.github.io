# Laporan pengembangan OxyGen V2.2

Pekerjaan berlangsung pada 13 Desember 2026 di branch `development`, berangkat dari commit `0319256` dengan perubahan V2.1 lokal. `main` tetap pada baseline. V2.2 belum di-commit, di-push, di-merge, atau diterbitkan.

## Implementasi dan perbandingan

| Area | Sebelum V2.2 | Perubahan lokal |
|---|---|---|
| Presentasi | Beranda profil dengan komponen lama dan hero foto arsip | Hero editorial hijau hutan, tipografi serif dan font sistem, visual program, layout responsif, galeri asli dan fokus ajakan kolaborasi |
| Navigasi | Anchor beranda dan katalog berdasarkan query | Rute lama dipertahankan; halaman Tentang dan Visi & Misi, Privasi, 404, Kemitraan, breadcrumb detail, dan konten terkait |
| Fitur | Katalog, pencarian, filter, Action Finder, dan email | Semua fungsi dasar dipertahankan; pencarian dapat dibuka melalui parameter `q`, galeri mendapat lightbox dan pemulihan fokus |
| SEO | Metadata awal beranda dan hub | Title, description, canonical, Open Graph, data terstruktur identitas, sitemap, robots, dan kebijakan indeks per rute |
| Ketahanan | V2.1 sudah menyediakan fallback katalog dan kontak, serta navigasi keyboard | Dipakai kembali dan diuji bersama fitur baru |

Prospect Institute digunakan untuk mempelajari hierarki tawaran, pengelompokan navigasi, posisi bukti dan kontak. Desain, isi, serta foto OxyGen dikembangkan sendiri. Catatan bagian yang terverifikasi dan yang belum diperiksa tersedia di [FEATURE_COMPARISON.md](FEATURE_COMPARISON.md).

## Foto, kompatibilitas aset, dan struktur

Empat foto Unsplash disimpan dalam lima ekspor WebP lokal. Hero tersedia dalam varian 1920 × 1080 dan 960 × 540, tiga program dalam 1200 × 800. Ekspor terbesar 477.024 byte. Seluruh foto program serta hero diberi label ilustrasi. Foto asli masih digunakan pada galeri dan portofolio, dan kedua logo tetap tersedia. Sumber, fotografer, serta lisensi tercatat di [IMAGE_CREDITS.md](IMAGE_CREDITS.md).

Kesembilan pasangan root cocok berdasarkan SHA-256 sebelum katalog V2.2 diperbarui. Seluruh salinan dipertahankan karena URL lawas masih dapat diakses dan penggunaannya belum dapat dipastikan. Penghematan dari penghapusan adalah 0 byte. Katalog yang dirawat adalah `data/content.json`; salinan `content.json` root menjadi versi kompatibilitas untuk URL lama.

| Lokasi | Isi |
|---|---|
| Root | Beranda, hub, tentang, privasi, 404, CSS, JavaScript, SEO, logo, dokumentasi, serta salinan kompatibilitas |
| `assets/` | Arsip foto yang sudah ada, varian hero di `hero/`, tiga gambar program di `programs/` |
| `data/`, `resources/` | Katalog utama dan checklist |
| `tests/`, `docs/` | Suite browser, fixture viewport, dan tangkapan layar |

## File dan status Git

- **Dibuat pada V2.2:** `about.html`, `privacy.html`, `404.html`, `editorial.css`, `sitemap.xml`, `robots.txt`, lima WebP di `assets/hero/` dan `assets/programs/`, `tests/preview-mobile.html`, `FEATURE_COMPARISON.md`, `SEO_GUIDE.md`, `DEPLOYMENT_GUIDE.md`, laporan ini, dan dua screenshot di `docs/`.
- **Diperbarui pada V2.2:** `index.html`, `hub.html`, `hub.js`, `script.js`, `catalog.js`, `data/content.json`, `tests/verify.js`, `tests/verify.ps1`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `AUDIT_WEBSITE.md`, `ROADMAP.md`, `DESIGN_GUIDELINES.md`, `CHANGELOG.md`, `TESTING.md`, `IMAGE_CREDITS.md`, dan `IMAGE_GUIDE.md`.
- **Dihapus:** tidak ada file proyek.
- **Diff dari commit baseline:** delapan file terlacak berubah, 601 baris ditambahkan dan 208 dihapus. File V2.1 dan V2.2 yang belum dilacak tetap berada di working tree dan terpisah dari statistik `git diff`.

## Preview dan batas

Buka `index.html` melalui Live Server dari root repositori. Jalankan suite sesuai [TESTING.md](TESTING.md). Tampilan desktop dan ponsel tersedia di [screenshot desktop](docs/v2.2-desktop.png) dan [screenshot ponsel](docs/v2.2-mobile.png).

Edge headless meluluskan 37 pemeriksaan mode normal dan 37 mode pengurangan animasi. Pengujian mencakup viewport 360, 390, 768, 1024, 1366, 1440, dan 1920 piksel, seluruh rute hub dan detail katalog, gambar, sitemap, unduhan, menu, fokus, dan fallback saat katalog atau JavaScript gagal. `git diff --check` lulus.

Kontak masih berupa draf email. Situs tidak mengambil profil, metrik, atau metadata yang belum terverifikasi. Cakupan manual yang masih diperlukan meliputi pembaca layar, perangkat nyata, urutan Tab asli, penyimpanan unduhan, dan pengiriman email. Validasi publik GitHub Pages dan Search Console menunggu persetujuan rilis. Rancangan fitur yang membutuhkan backend tercatat di [FEATURE_COMPARISON.md](FEATURE_COMPARISON.md).

Langkah berikutnya adalah meninjau hasil secara lokal, melengkapi dokumentasi organisasi yang terverifikasi, dan meminta persetujuan sebelum melakukan tindakan Git atau penerbitan.
