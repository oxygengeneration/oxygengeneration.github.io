# Perbandingan fitur OxyGen dan Prospect Institute

Pemeriksaan 13 Desember 2026 menggunakan HTML publik. Beranda Prospect Institute berhasil dibaca lewat HTTP. Halaman menampilkan urutan hero, pengenalan, keahlian, layanan, editorial, dokumentasi, dan ajakan kontak. Pengamatan ini tidak menyimpulkan implementasi server, data internal, atau hasil aksesibilitas situs referensi. [Prospect Institute](https://prospect.institute/)

Halaman Tentang, Keahlian, Layanan, Berita, Buku, Impact Lighthouse, dan Kontak mengembalikan dokumen dengan judul utama. URL `/portfolio` dan `/insights/events` yang tercantum pada beranda merespons HTTP 404 saat diperiksa. Isi kedua halaman itu belum terverifikasi. [Keahlian](https://prospect.institute/expertise) · [Buku](https://prospect.institute/books) · [Impact Lighthouse](https://prospect.institute/insights/impact-lighthouse)

| Area | Prospect Institute yang teramati | OxyGen V2.2 dan arah adaptasi | Prioritas |
|---|---|---|---|
| Header dan struktur | Tautan About, Expertise, Services, Portfolio, Insights, dan Contact teridentifikasi pada beranda | Menu desktop berkelompok, drawer mobile, pencarian katalog, CTA email; kategori tetap dapat dibuka dari hub | Tinggi |
| Hero dan penyajian | Judul besar, foto hero, pengenalan organisasi, dan ajakan kontak teridentifikasi. Komposisi visual lintas perangkat belum diukur | Tata letak hero dua kolom, judul serif, hijau OxyGen, dan WebP lokal dengan dua lebar | Tinggi |
| Profil dan tim | Rute About terverifikasi; isi profil tim per orang belum dievaluasi | Halaman Tentang dan Visi & Misi; halaman tim menunggu profil terverifikasi | Tinggi |
| Layanan dan keahlian | Beranda menampilkan bagian layanan dan keahlian serta tautan kategori dan rute masing-masing | Katalog, pencarian, filter, breadcrumb, detail, konten terkait, dan ajakan email | Tinggi |
| Program dan portofolio | Tautan Portfolio dan bagian dokumentasi terlihat di beranda | Tiga program dengan visual ilustrasi berlabel. Galeri dan portofolio memakai arsip OxyGen | Tinggi |
| Insights, publikasi, agenda | Tautan berita, daftar acara dan buku, serta bagian editorial beranda teridentifikasi | Rute kategori dan satu checklist. Kategori yang menunggu konten menampilkan pesan kosong | Menengah |
| Dampak dan assessment | Tautan Impact Lighthouse terlihat. Perilaku alat assessment tidak diuji | Kerangka dampak, Action Finder lokal, dan unduhan teks tanpa penyimpanan | Menengah |
| CTA dan footer | Ajakan kontak serta footer dengan kelompok tautan terlihat | Konsultasi, kemitraan, relawan, program, privasi, dan kembali ke atas | Tinggi |
| Mobile dan aksesibilitas | Perilaku menu, fokus, breakpoint, kontras, dan pembaca layar belum diuji pada situs referensi | Drawer, menu keyboard, Escape, kontrol jeda, lightbox, dan mode reduced motion diuji melalui suite OxyGen | Tinggi |

## Batas hosting dan rancangan layanan tambahan

GitHub Pages menyajikan aset dan halaman statis. OxyGen menyimpan katalog di JSON, menghitung rekomendasi di browser, dan membuka draf email. Halaman tim, agenda, dan karier dapat diperbarui melalui repositori ketika materi siap.

Untuk tahap berikutnya, CMS editorial dapat menghasilkan berkas statis melalui alur ulasan. Login admin, basis data, pendaftaran, formulir tersimpan, newsletter, serta email otomatis memerlukan layanan yang disetujui. Sebelum memilih layanan, tentukan pemilik data, retensi, penanganan spam, proses ekspor atau penghapusan, serta siapa yang mengelola akses. Belum ada layanan yang diaktifkan.
