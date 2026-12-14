# Riwayat perubahan OxyGen

## 14 Desember 2026 — Rilis aksen daun beranda

- Memindahkan motif transparan dari belakang judul ke sudut kanan atas foto hutan. Edge headless lulus dalam mode normal dan pengurangan gerak. Posisi dan kontras diperiksa di Live Server pada desktop dan simulasi ponsel. Belum diuji pada perangkat fisik.

## Rilis GitHub Pages 14 Desember 2026

- Menggabungkan perubahan desain, katalog, logo dan Oxy AI lokal yang dirinci dalam catatan pengembangan di bawah. Integrasi penyedia AI eksternal tetap nonaktif.
- Mempertahankan delapan salinan lama di root setelah URL checklist dan gambar lama terbukti masih aktif. Seluruh salinan cocok dengan berkas utama di `resources/` atau `assets/`.
- Edge headless melaporkan nol kegagalan pada mode normal dan pengurangan gerak. Pengujian Worker menggunakan simulasi. Perangkat fisik, pembaca layar, dan aplikasi email belum diuji.

## 14 Desember 2026 — Lambang header transparan, belum dirilis

- Header dan menu ponsel memakai SVG yang digambar ulang dari Bahan OxyGen (3).png. Logo lama tetap tersedia. Server pengujian kini menyajikan SVG.
- Edge headless lulus pada mode normal dan pengurangan gerak. Lambang putih diperiksa di Live Server pada header katalog dan Tentang dalam tema gelap. Tampilan pada perangkat fisik dan GitHub Pages belum diuji.

## 14 Desember 2026 — Header menu ringkas, belum dirilis

- Tinggi header katalog mengikuti isi. Logo kecil di kanan berukuran 68 px pada desktop dan 32 px pada ponsel. Motif dua daun dari lampiran pengguna menjadi latar khusus beranda. Foto kartu dan detail katalog diperkecil.
- Edge headless lulus pada mode normal dan pengurangan gerak. Ukuran Laporan Dampak dan Climate Action diuji pada lebar 320, 390, 768 dan 1440 px. Tampilan beranda dan Laporan Dampak diperiksa melalui Live Server pada desktop. Perangkat fisik dan GitHub Pages belum diuji.

## 14 Desember 2026 — Keahlian dan tema situs, belum dirilis

- Hero katalog memakai gradien hijau ke teal dan watermark Logo-o2. Detail empat bidang Keahlian menampilkan ringkasan, contoh fokus, tautan konsultasi dan bidang terkait. Beranda memakai hero yang lebih ringkas. Plus Jakarta Sans digunakan untuk judul dan isi. File Outfit tetap tersedia untuk kompatibilitas.
- Tema mengikuti sistem hingga pengguna memilih sendiri melalui tombol tema. Pilihan tersimpan di localStorage jika tersedia. Oxy AI mempertahankan panel kaca gelap.
- Foto ilustrasi Keahlian memakai dua WebP baru dan dua foto program yang sudah tersedia. Lihat IMAGE_CREDITS.md. Arsip kegiatan tetap dipakai untuk dokumentasi. Pemeriksaan hash tidak menemukan duplikat identik di assets/.
- Edge headless melalui tests/verify.ps1 lulus tanpa kegagalan pada mode normal dan pengurangan gerak. Pengujian Climate Action mencakup 320, 390, 768 dan 1440 piksel. Pratinjau visual lokal tema gelap diperiksa pada desktop dan iframe 390 piksel. Live Server mengembalikan HTTP 200 untuk foto Keahlian dan kedua ukuran hero beranda.
- Belum diuji pada perangkat fisik, pembaca layar, aplikasi email atau GitHub Pages. Tinjau contoh fokus bersama pengelola sebelum publikasi.

## Oxy AI — belum dirilis

- Memperbarui panel Oxy AI dengan tema Dark Glassmorphism, latar gelap cadangan, tata letak ringkas, aksen lime, serta transisi buka dan tutup yang mengikuti preferensi pengurangan gerak.
- Menambahkan asisten lingkungan bilingual melalui panel mengambang dan halaman khusus. Mode FAQ lokal memiliki riwayat sesi, pertanyaan cepat, reset, indikator pencarian, salin, dan tautan sumber.
- Menyiapkan Worker opsional untuk Workers AI atau OpenAI. Model hanya dapat memilih sumber terverifikasi. Konfigurasi daring dinonaktifkan secara bawaan.

## Pembersihan struktur — belum dirilis

- Menghapus delapan salinan root yang identik dengan versi utama berdasarkan SHA-256, dengan penghematan 1.061.953 byte dari file yang dihapus.
- Mempertahankan `content.json` di root sebagai arsip karena tiga jalur gambar programnya berbeda dari katalog aktif. Situs memakai `data/content.json`.
- Membuang aturan CSS admin dan catatan lama yang tidak dipakai serta override posisi header katalog yang tertimpa. Header, hero, font, foto dan kedua logo tetap tersedia.

## Penyempurnaan header dan hero — belum dirilis

- Menyatukan header transparan dengan gradasi Emerald–Teal beranda dan hub. Mulai 50 piksel, header sticky menampilkan gradasi semi-transparan, blur 14 piksel, dan bayangan tanpa perubahan tinggi.
- Menggunakan Lime untuk CTA, mempertahankan logo asli, serta menyediakan header terang pada halaman tanpa hero gelap.
- Menambah pengujian dua kondisi header, ambang scroll, kontras, dan stabilitas layout di desktop dan ponsel.

## V2.3 — belum dirilis

- Menerapkan palet Forest & Lime, header sticky bergradasi dengan fallback opak, navigasi berkontras gelap, dan CTA membulat.
- Menggunakan Outfit dan Plus Jakarta Sans dari berkas WOFF2 lokal. Menyamakan bobot tipografi, fokus, tombol, panel katalog, drawer, dan footer.
- Menambah pemeriksaan pemuatan font, kontras, visibilitas fokus, sticky header, dan galat konsol. Menyimpan perbandingan tangkapan layar V2.2 dan V2.3.

## V2.2 — belum dirilis

- Mendesain ulang beranda dan hub dengan tata letak editorial, foto hero responsif dan tiga foto program berlisensi.
- Menambah halaman tentang, privasi, 404, rute kemitraan, breadcrumb detail, hasil pencarian berparameter, konten terkait, dan lightbox galeri.
- Menambah metadata SEO, sitemap, robots, dan data terstruktur organisasi.
- Memperluas suite lokal dan mendokumentasikan lisensi, benchmark, preview, serta alur penerbitan yang memerlukan persetujuan.

## V2.1 — perubahan dasar yang dipertahankan

- Menambahkan validasi katalog bersama dan pesan untuk data kosong, data rusak, skema salah, serta gangguan jaringan.
- Mempertahankan akses kontak relawan dan konsultasi ketika katalog gagal dan menambahkan fallback email tanpa JavaScript.
- Menyediakan navigasi dasar tanpa skrip utama dan memastikan konten beranda tampil sejak halaman dirender.
- Memperbaiki navigasi keyboard dropdown, pemulihan fokus saat Escape, dan kontrol jeda/putar galeri.
- Menyesuaikan label katalog dan konsultasi email.
- Menambahkan dokumentasi dan pemeriksaan lokal tanpa pemasangan dependensi. Salinan URL lama dan kedua logo tetap tersedia.

## Baseline

- `0319256` Integrasi VS Code dengan GitHub.
- `e63f707` Pembaruan struktur folder situs.
- `5df8e14` Rilis awal website.
