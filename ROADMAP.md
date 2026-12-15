# Roadmap pengembangan OxyGen

## Google Analytics 4 Standard — 16 Desember 2026

- Rilis khusus Analytics dari main. Modul bersama, 12 halaman publik, templat artikel terbit, [11 event khusus](ANALYTICS_EVENTS.md), persetujuan dasar, pengaturan footer, kebijakan privasi dan batas biaya Rp0.
- Chrome simulasi lulus untuk izin, penolakan, pencabutan, perubahan lintas konteks, sanitasi, tema, tombol Oxy AI, tampilan ponsel dan desktop. Tidak ada pengiriman ke properti produksi.
- Menunggu pemeriksaan [pengaturan properti](GOOGLE_ANALYTICS_GUIDE.md) oleh pemilik, termasuk penonaktifan Enhanced Measurement. Verifikasi Realtime dan permintaan aktual memerlukan rilis yang disetujui. Tidak ada persetujuan untuk memublikasikan V2.5.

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
