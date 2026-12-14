# Panduan gambar OxyGen

## Lokasi aset

| Folder | Penggunaan |
|---|---|
| `assets/original/` | Arsip dokumentasi asli OxyGen untuk aset baru |
| `assets/stock/` | Foto stok yang lisensinya mengizinkan penyimpanan dan publikasi |
| `assets/hero/` | Foto utama beranda atau halaman |
| `assets/services/` | Foto layanan dan keahlian |
| `assets/programs/` | Foto OxyGen Academy, Oxygen Reaction, dan OxyGen Lab |
| `assets/insights/` | Foto artikel, publikasi, dan agenda |
| `assets/placeholders/` | Pengganti visual sementara |
| `assets/icons/` | Ikon dan aset grafis kecil |

Foto dokumentasi lama masih berada langsung di `assets/`. `Logo-o2.png` dan `logo-oxygen-full.png` berada di root. Pertahankan foto dokumentasi dan periksa seluruh referensi serta URL publik lama sebelum mengubah jalurnya.

Gunakan `assets/foto-1.webp` untuk arsip hero awal dan `assets/kegiatan-1.jpg` sampai `assets/kegiatan-6.jpg` untuk arsip kegiatan. Salinan identik di root dipertahankan untuk kompatibilitas URL lama. Hero aktif tetap memakai `assets/hero/` dan gambar ketiga program memakai `assets/programs/`. Kelima WebP stok memiliki referensi aktif.

Hero V2.2 menggunakan `assets/hero/hero-main.webp` dan varian `hero-main-960w.webp`. Foto program berada di `assets/programs/`. Untuk menggantinya, gunakan nama yang sama atau ubah rujukan beranda dan entri program di katalog. Perbarui dimensi intrinsik, kredit, dan label ilustrasi sesuai foto pengganti.

## Ukuran yang disarankan untuk redesign

| Penempatan | Rasio aspek | Ukuran ekspor awal |
|---|---|---|
| Hero lebar | 16:9 | 1920 × 1080 px |
| Hero split atau crop vertikal di ponsel | 4:5 | 960 × 1200 px |
| About Us dan potret tim berizin | 4:5 | 960 × 1200 px |
| Kartu layanan, keahlian, program, dan galeri | 3:2 | 1200 × 800 px |
| Sampul Insights, Publications, Events, Impact Center, dan Contact | 16:9 | 1280 × 720 px |

Sesuaikan ukuran ekspor dengan ukuran tayang. Jika perlu, sediakan varian lebar melalui `srcset` dan `sizes`. Gunakan WebP atau AVIF bila alat yang tersedia mendukungnya. Tentukan crop berdasarkan subjek foto dan periksa tampilannya di layar sempit.

## Cara mengganti foto

1. Gunakan huruf kecil, angka, dan tanda hubung. Beri nama berdasarkan penempatan atau topik yang stabil, misalnya `hero-beranda.webp`, `program-oxygen-reaction.webp`, atau `layanan-pelatihan-lingkungan.webp`. Tambahkan akhiran seperti `-960w` untuk varian lebar.
2. Simpan foto asli sebagai arsip dan buat ekspor tayang secara terpisah. Foto pengganti dapat memakai jalur tayang yang sama jika ekstensi, rasio, dan fungsi gambarnya sesuai. Perbarui atribut dimensi dan teks alternatif jika karakter foto berubah.
3. Untuk hero dan gambar statis, ubah referensi di `index.html` atau halaman terkait. Perbarui preload hero jika URL-nya berubah. Untuk gambar katalog, perbarui properti `image` pada entri terkait di `data/content.json`. Gunakan satu jalur tayang per konteks agar perubahan tidak tersebar di banyak templat. Gunakan `data/content.json` sebagai sumber utama katalog.
4. Jika nama, format, atau lokasi file berubah, cari jalur lama pada HTML, CSS, JavaScript, JSON, preload, dan `srcset`. Perbarui seluruh referensi terkait dan pertahankan jalur lama jika kompatibilitas URL publik belum dapat dijamin.
5. Gunakan `alt` deskriptif pada foto informatif dan `alt=""` pada gambar dekoratif. Tambahkan `width` dan `height` sesuai dimensi intrinsik. Beri `loading="lazy"` pada gambar di luar tampilan awal. Muat hero yang langsung terlihat tanpa lazy loading.
6. Perbarui [IMAGE_CREDITS.md](IMAGE_CREDITS.md). Jika stok masih digunakan dan konteksnya dapat disalahartikan, tampilkan label “Foto ilustrasi”. Gunakan dokumentasi asli untuk kegiatan, profil anggota, klien, dan capaian.

## Pemeriksaan sebelum rilis

- Gunakan path relatif seperti `assets/hero/hero-beranda.webp` dengan huruf besar dan kecil yang sama persis dengan nama file.
- Buka beranda dan detail hub melalui Live Server. Periksa Network untuk respons HTTP yang berhasil, termasuk gambar yang baru dimuat setelah halaman digulir dan varian dari `srcset`.
- Uji pada layar sempit dan lebar. Pastikan foto tidak terpotong secara bermasalah dan ruangnya sudah tersedia sebelum gambar selesai dimuat. Jalankan juga pemeriksaan lokal di [TESTING.md](TESTING.md).
- Setelah deployment disetujui, ulangi pemeriksaan pada URL GitHub Pages. Periksa gambar, ikon, varian responsif, serta jalur publik lama yang dipertahankan.
