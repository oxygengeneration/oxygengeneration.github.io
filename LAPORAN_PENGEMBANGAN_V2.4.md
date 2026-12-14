# OxyGen V2.4 — Editorial & Knowledge Platform

Catatan historis 14 Desember 2026. Rilis 15 Desember memuat lima artikel. Lihat [riwayat perubahan](CHANGELOG.md).

## Hasil

Halaman [Insights](insights.html) tersedia langsung di root. Belum ada tulisan yang disetujui untuk terbit. Arsip menampilkan pilihan materi katalog, indeks artikel berisi array kosong dan RSS siap menerima tulisan pertama. Untuk melihat seluruh fitur, jalankan build demo sesuai [panduan penerbitan](ARTICLE_PUBLISHING_GUIDE.md), lalu buka `preview-insights/index.html` melalui server HTTP lokal. Halaman contoh tidak masuk Git, sitemap, indeks Oxy AI atau pencarian global. Sumber latihan di examples aman untuk repositori publik dan bukan laporan kegiatan.

## Audit dan keputusan desain

- Katalog asli berisi layanan, bidang keahlian, program, dokumentasi dan checklist. Katalog tetap memakai data/content.json dan struktur kind/slug. Arsip lama hub.html?section=news tetap berfungsi. Artikel memakai nama berkas permanen berdasarkan slug. Generator membuat halaman statis, sehingga prosa dan navigasi inti tidak bergantung pada JavaScript.
- [Beranda Greenpeace Indonesia](https://www.greenpeace.org/indonesia/) mengelompokkan isu, sedangkan [Kabar dan Cerita](https://www.greenpeace.org/indonesia/kabar-dan-cerita/) menampilkan rangkaian tulisan. OxyGen mengadaptasi pemisahan topik dan kronologi melalui sorotan, daftar terbaru dan filter program.
- [Arsip artikel](https://www.greenpeace.org/indonesia/category/kabar-dan-cerita/artikel/) dan [arsip riset](https://www.greenpeace.org/indonesia/category/kabar-dan-cerita/riset/) menjadi acuan pemisahan jenis bacaan. [Panduan Planet 4](https://planet4.greenpeace.org/content/posts/create-new-post/) menjadi acuan konteks penulis, berbagi, aksi lanjutan dan bacaan terkait. Beranda [Prospect](https://prospect.institute/) hanya dapat ditinjau melalui cuplikan indeks pencarian. Hubungan topik dan program diterapkan melalui tautan ke katalog. Tidak ada materi visual, tulisan atau kode dari situs acuan yang disalin.
- Arsip menggunakan lebar maksimal 1240 piksel, hero kompak, Outfit untuk judul, Plus Jakarta Sans untuk teks dan grid 3/2/1 kolom. Artikel memakai lebar maksimal 760 piksel, teks 16–16,64 piksel dan jarak baris 1,76. Sorotan muncul satu kali pada tampilan awal. Enam hasil tambahan ditampilkan per halaman. Pengurutan atau filter memasukkan sorotan ke hasil reguler.
- Delapan contoh menggunakan tanggal simulasi, tanpa identitas atau hasil riset rekaan. Contoh literasi iklim merujuk [registrasi DOI IPCC](https://apps.ipcc.ch/utility/doi/detail.php?q=10.59327%2Fipcc%2Far6-9789291691647). Ilustrasi tercatat dalam [kredit](IMAGE_CREDITS.md).

## Peta berkas

| Bagian | Lokasi |
|---|---|
| Sumber dan contoh | articles/, examples/, tools/templates.mjs |
| Validasi, Markdown, HTML dan indeks | tools/build-insights.mjs, tools/markdown.mjs, tools/layouts.mjs |
| Antarmuka | insights.html, insights.css, insights.js, editorial.css |
| Integrasi | index.html, home.js, hub.html, hub.js, catalog.js, article-index.js, oxy-ai.js, oxy-knowledge.js |
| Keluaran | insights/ setelah ada artikel terbit, data/articles.json, feed.xml, sitemap.xml |
| Aset | assets/insights/ dan foto lokal yang sudah dikreditkan |
| Pengujian | tests/insights-build.mjs, tests/verify.js, tests/verify.ps1, tests/preview-insights.html |

Oxy AI membaca ringkasan publik dan menautkan sumber statis. Pemeringkatan lokal tetap memakai mekanisme FAQ yang ada. Tidak ada pengiriman naskah privat, pengaktifan model eksternal, login semu atau perubahan kredensial.

## Pratinjau Chrome

Halaman baca menggunakan satu tautan asli per kartu, header gradasi tetap, tag di awal dan akhir, serta tombol khusus untuk menyalin alamat. Galeri akhir bersifat opsional. Tangkapan halaman lengkap memakai artikel demo tentang aliran air. Naskah yang belum disetujui tidak dirender.

| Halaman | Desktop terang | Desktop gelap | Ponsel terang | Ponsel gelap |
|---|---|---|---|---|
| Arsip demo | [PNG](docs/v2.4-archive-desktop-light.png) | [PNG](docs/v2.4-archive-desktop-dark.png) | [PNG](docs/v2.4-archive-mobile-light.png) | [PNG](docs/v2.4-archive-mobile-dark.png) |
| Artikel demo | [PNG](docs/v2.4-story-desktop-light.png) | [PNG](docs/v2.4-story-desktop-dark.png) | [PNG](docs/v2.4-story-mobile-light.png) | [PNG](docs/v2.4-story-mobile-dark.png) |
| Artikel lengkap | [PNG](docs/v2.4-story-full-desktop-light.png) | [PNG](docs/v2.4-story-full-desktop-dark.png) | [PNG](docs/v2.4-story-full-mobile-light.png) | [PNG](docs/v2.4-story-full-mobile-dark.png) |

## Verifikasi dan batasan

Chrome lulus 114 pemeriksaan dalam dua mode setelah pembaruan halaman lengkap. Build uji terisolasi memverifikasi penerbitan dan penarikan tanpa membuat artikel publik. Lihat [prosedur dan keterbatasan](TESTING.md), [pedoman](EDITORIAL_GUIDELINES.md) dan [templat](CONTENT_TEMPLATES.md).

Sebelum rilis, tinjau perubahan terpisah pada enam salinan kegiatan di root dan dua JPG baru di assets. File utama di assets/kegiatan-1.jpg hingga assets/kegiatan-6.jpg tetap tersedia. Rute lama di root berisiko memberikan 404 bila penghapusan ikut dirilis. Tidak ada commit, push, merge atau deployment dalam pekerjaan ini.
