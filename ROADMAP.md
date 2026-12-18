# Roadmap pengembangan OxyGen

## 18 Desember 2026 · Penyuntingan langsung

Super Admin dapat menyimpan dan mengirim berita serta esai foto melalui satu konfirmasi. Token dispatch terverifikasi melalui run 50295176534. Periksa laporan deployment untuk hasil uji tanpa konten. Verifikasi penerbitan substansi baru menunggu materi yang diizinkan.

## V2.7 · Rilis produksi 17 Desember 2026

Workflow OIDC, build Pages melalui token bawaan dan Worker sudah tayang. Tersisa token dispatch pemilik serta uji pertama melalui Studio memakai materi yang disetujui. Lihat [rilis akhir](FINAL_RELEASE_V2.7.md).

## V2.7 · Integrasi Studio

Tersedia alur rilis artikel dan katalog terpilih, audit D1, konfirmasi mode tunggal, pemeriksaan hasil Pages dan retry. Aktivasi, pengujian produksi serta keterbatasan modul dicatat di [laporan](CMS_DEPLOYMENT_REPORT.md).

## V2.7 · Research & Publications

- [x] Portal, katalog terpisah, navigasi, panduan sementara dan pembuatan halaman HTML per publikasi.
- [x] Halaman konsep, enam bidang kajian, detail akademik dan dropdown ringkas.
- [x] Simulasi tahap telaah privat di Studio lokal dan kode Worker dengan uji akses Editor, Super Admin dan Penulis.
- [ ] Pengesahan identitas, kebijakan, dewan redaksi, dan prosedur keputusan.
- [ ] Penyimpanan naskah privat, pemisahan akses penulis dan penelaah per tugas, audit keamanan dan uji alur lengkap sebelum menerima pengajuan.

## V2.7 · Editor foto

Worker sudah diperbarui untuk penggantian foto, potong dan ubah ukuran. [Panduan editor](CMS_USER_GUIDE.md). [Persiapan Actions](CMS_SETUP_GUIDE.md) tersedia lokal. Aktivasi workflow dan publikasi langsung masih memerlukan konfigurasi dan izin terpisah.

## V2.6 · Editorial Studio daring

- Selesai lokal pada 16 Desember 2026. Dashboard V2.5 diperluas dengan editor visual, Worker OAuth, peran, draf privat, media, katalog dan paket penerbitan. [Laporan dan gambar](LAPORAN_PENGEMBANGAN_V2.6.md).
- Lulus simulasi keamanan, alur tinjauan, build terisolasi dan regresi publik. [Pengujian](TESTING.md).
- Worker oxygen-cms aktif di Cloudflare. Binding DB diverifikasi dan skema diterapkan. Pengujian kolaborasi tiga akun nyata dan penerbitan katalog tetap terpisah.

## Penutupan V2.5 · 16 Desember 2026

Rilis [e2d4ab3](FINAL_RELEASE_V2.5.md) berhasil. Pemisahan berkas Pages, uji Chrome dan verifikasi HTTP selesai. Pemilik masih perlu memeriksa dasbor Google. Publikasi riset baru menunggu persetujuan dokumen. CMS daring dan Worker tetap nonaktif.

## Rilis V2.5 — 16 Desember 2026

Pemilik menyetujui penerbitan situs statis melalui main di GitHub Pages. Catatan lokal di bawah merekam tahap sebelum persetujuan. Studio tetap lokal. CMS daring, Worker dan perubahan akun Google berada di luar rilis ini.

## Kelanjutan V2.5 setelah rilis Analytics

- Sinkronisasi lokal selesai. Development maju dua commit ke 42a6b55 dari main. Cadangan 65 berkas dicocokkan sebelum penyuntingan. Tidak ada commit baru, push, merge atau deployment.
- Editorial Studio dan Media Library selesai diuji lokal. Editor dapat memulihkan revisi, memilih foto berdasarkan pemakaian, mengisi galeri dan sumber, lalu memeriksa pratinjau.
- Research Repository mendukung ekspor metadata per entri, validasi berkas dan data terstruktur. Katalog menunggu dokumen riset berizin.
- Oxy AI memprioritaskan kecocokan judul dari indeks publik. Pengguna konsultasi dan kemitraan dapat meninjau draf email.
- Pemeriksaan keluaran tanpa penulisan tersedia untuk persiapan CMS. Autentikasi daring dan Worker belum diaktifkan. Hasil pengujian tercatat di [TESTING.md](TESTING.md).

## Google Analytics 4 Standard — 16 Desember 2026

- Rilis khusus Analytics di main melalui commit `42a6b55`. Modul bersama, 12 halaman publik, templat artikel terbit, [11 event khusus](ANALYTICS_EVENTS.md), persetujuan dasar, pengaturan footer, kebijakan privasi dan batas biaya Rp0.
- Chrome simulasi lulus untuk izin, penolakan, pencabutan, perubahan lintas konteks, sanitasi, tema, tombol Oxy AI, tampilan ponsel dan desktop. Tidak ada pengiriman ke properti produksi.
- GitHub Pages terverifikasi pada 35 URL. Pemeriksaan [pengaturan properti](GOOGLE_ANALYTICS_GUIDE.md) termasuk Enhanced Measurement dan laporan Realtime masih menunggu akses pemilik. V2.5 tetap lokal.

## V2.5 — 16 Desember 2026

1. Baseline selesai. Branch development di a96e3f5 dengan enam perubahan lokal audit dan lanskap serta spesifikasi di assets. Lima naskah terbit, 65 gambar di assets dengan SHA-256 berbeda. Lihat [audit produksi](AUDIT_WEBSITE.md). Redirect lama belum tersedia. Worker nonaktif.
2. Studio selesai lokal, validasi bersama di tools/article.mjs, revisi dan ekspor di tools/studio.mjs.
3. Media selesai lokal. Sebanyak 64 gambar raster, dimensi aktual, hubungan artikel dan turunan WebP melalui browser. SVG tidak diterima.
4. Repositori riset terintegrasi dengan katalog publikasi. Satu template tersedia. Naskah riset dan PDF menunggu sumber resmi.
5. SEO selesai lokal. Sitemap 32 URL, Open Graph dan JSON-LD diperbarui. Verifikasi Search Console menunggu pemilik.
6. Oxy AI lokal dan Worker simulasi selesai. Indeks terbit dipakai kedua jalur. CORS produksi, model dan Turnstile menunggu akun serta izin.
7. Formulir konsultasi dan kemitraan selesai lokal dengan persetujuan privasi, validasi dan draf email. Pengiriman tidak diuji.
8. Evaluasi [CMS](CMS_SETUP_GUIDE.md) selesai. Aktivasi terblokir sampai autentikasi, kuota dan izin pemilik terverifikasi.
9. Pengujian lokal selesai. Chrome meluluskan 120 pemeriksaan dua mode, 557 referensi lokal memiliki target. Studio menghasilkan ekspor simulasi terisolasi dan empat pratinjau. Batas pengujian ada di [TESTING](TESTING.md).
10. [Laporan V2.5](LAPORAN_PENGEMBANGAN_V2.5.md), panduan dan bukti selesai lokal. Berkas verifikasi Google di root belum diterbitkan. Commit, push, merge, rilis, perubahan akun dan biaya menunggu persetujuan terpisah.

## V2.4 — Platform editorial

- Selesai lokal di development — generator Markdown, enam templat, delapan kategori, arsip, halaman baca, pencarian, program, indeks publik untuk Oxy AI, RSS, sitemap. Lihat [laporan](LAPORAN_PENGEMBANGAN_V2.4.md).
- Rilis 15 Desember 2026 — lima artikel kegiatan OxyGen, galeri baru dan tata letak beranda ringkas.
- Tindak lanjut — uji perangkat fisik dan pembaca layar. Tautan langsung ke foto kegiatan lama tidak lagi berlaku.
- Tahap berikutnya — CMS privat, autentikasi editor dan ekspor melalui alur peninjauan sesuai [panduan](ARTICLE_PUBLISHING_GUIDE.md).

## Pelaksanaan V2.2

| Fase | Kriteria penerimaan | Status |
|---|---|---|
| Baseline | Branch `development`, perubahan V2.1 terpetakan | Selesai. Perbaikan V2.1 dan suite pengujian dipakai kembali. |
| Aset lama | Hash dan referensi cocok; hapus hanya jika kompatibilitas URL dapat dipastikan | Selesai dengan retensi. Audit menemukan kesembilan URL lama masih dapat diakses dan tidak ada data yang membuktikan penghentian aman. |
| Foto dan benchmark | Sumber serta lisensi per aset tercatat; perbandingan memisahkan temuan dan ketidakpastian | Selesai. Empat foto Unsplash dioptimalkan dan dicatat. Hasil perbandingan memisahkan rute terverifikasi dari yang tidak dapat dibuka. |
| Redesign dan fitur | Beranda responsif, rute lama berfungsi, fitur statis dapat digunakan | Selesai lokal. Foto ilustrasi berlabel, lightbox, breadcrumb, konten terkait, kemitraan, dan halaman statis tersedia. |
| SEO dan verifikasi | Metadata, indeks, aksesibilitas dan pemeriksaan lokal terverifikasi | Selesai lokal. Edge headless meluluskan 37 pemeriksaan per mode. Tinjauan perangkat nyata dan verifikasi indeks publik masih terbuka. |
| Dokumentasi dan laporan | Panduan terbarui, hasil dan batas pengujian tercatat | Selesai. Laporan, screenshot, panduan SEO serta penerbitan tersedia. |

## Pekerjaan lanjutan

1. **Keandalan.** Uji manual navigasi keyboard asli, pembaca layar, unduhan, dan email sebelum meminta persetujuan publikasi.
2. **Kesiapan konten.** Lengkapi portofolio, sumber foto, profil, agenda, publikasi, dan indikator bersama pemilik konten. Ganti gambar ilustrasi ketika dokumentasi yang sesuai tersedia.
3. **Operasional.** Setelah rilis disetujui, periksa metadata berbagi dan indeks publik. Jika diperlukan formulir tersimpan, tentukan pemilik data dan layanan yang disetujui sebelum implementasi.

## Pembersihan struktur

- Delapan salinan root yang identik dihapus dengan persetujuan pengguna. Katalog root memiliki pemetaan gambar yang berbeda untuk Academy, Reaction, dan Lab sehingga tetap disimpan sebagai arsip. Referensi aktif sudah memakai `assets/`, `data/`, dan `resources/`.
- Audit SHA-256 terhadap 73 file proyek sebelum pembersihan hanya menemukan delapan pasangan tersebut. `.git` dan profil sementara browser berada di luar cakupan audit aset.
- Arsip hero, kedua logo, dokumentasi, serta fixture screenshot ponsel lama tetap disimpan. Lima file stok WebP aktif. Folder aset kategori yang kosong tersedia untuk pengembangan.
- Aturan CSS admin, catatan lama, dan override posisi katalog yang tidak berlaku dibersihkan. Perulangan konstruksi URL detail di beranda dan hub dicatat untuk refaktor terpisah. Perulangan kartu galeri menunjang animasi dan dipertahankan.

## Dasar perbandingan desain

Beranda Prospect Institute yang diakses melalui HTML publik menampilkan urutan penawaran utama, pengenalan organisasi, keahlian dan layanan, dokumentasi dampak, serta ajakan kontak. OxyGen memiliki pola hierarki yang serupa, dengan pembeda berupa tiga program, galeri kegiatan, dan Action Finder. Ambil prinsip pengelompokan jalur pengguna dan penempatan bukti dekat penawaran. Identitas, copy, komponen dan aset OxyGen tetap dikembangkan sendiri. Perbandingan ini menilai struktur konten, bukan hasil uji visual lintas perangkat. [Prospect Institute](https://prospect.institute/)

## Rencana per bagian

| Bagian | Arah redesign |
|---|---|
| Homepage | Susun alur misi → program/layanan → bukti → materi → kolaborasi. |
| Header dan mega menu | Kelompokkan jalur organisasi, penawaran, pengetahuan, dan aksi. Beri akses pencarian konsisten serta versi menu mobile yang ringkas. |
| Hero | Tegaskan misi OxyGen dengan foto berizin dan ajakan menuju program atau email. |
| About Us | Jelaskan pendekatan Learn • React • Restore dan kelompok yang dilayani. Tampilkan tonggak setelah verifikasi. |
| Our Team | Rancang profil berisi peran dan keahlian. Terbitkan informasi dengan persetujuan anggota. |
| Expertise | Sajikan topik dan hubungkan ke layanan, program, serta sumber belajar yang relevan. |
| Services | Untuk setiap layanan, jelaskan kebutuhan yang ditangani, keluaran dan cara menghubungi tim. |
| Programs | Beri tiap program tujuan, audiens, cara berpartisipasi, dan tindak lanjut. |
| Projects dan Portfolio | Gunakan studi kasus dengan konteks, aksi, dokumentasi, dan hasil terverifikasi. |
| Insights | Sediakan daftar artikel, topik, tanggal, dan sumber setelah tulisan siap diterbitkan. |
| Publications | Tampilkan jenis file, status, tanggal, dan tombol akses atau unduh. |
| Events | Pisahkan acara mendatang dan arsip, dengan tanggal, zona waktu, lokasi serta status pendaftaran. |
| Impact Center | Hubungkan indikator dengan metode, periode, dan bukti. Tampilkan angka setelah diverifikasi. |
| Action Finder | Pertahankan langkah singkat, jelaskan dasar rekomendasi, dan berikan akses detail serta unduhan. |
| Contact | Tawarkan draf email sesuai topik, alamat yang bisa disalin, dan informasi tindak lanjut yang telah disetujui. |
| Footer | Prioritaskan kontak, navigasi penting, program, dan materi. |

## SEO dan visibilitas merek

- [x] Implementasi di development, audit metadata dan panduan Search Console.
- [x] Rilis publik dan Worker terverifikasi.
- [ ] Periksa pengindeksan dan pantau performa pencarian merek di Search Console.
