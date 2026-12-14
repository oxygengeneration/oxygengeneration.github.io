# Pedoman desain OxyGen

- Pertahankan dua logo resmi, nama Oxygen Generation Movement, dan pesan Learn • React • Restore. Gunakan foto dokumentasi OxyGen yang memiliki izin publikasi dan lengkapi dengan stok foto sesuai ketentuan di bawah.
- Gunakan token tema di `editorial.css`. Utamakan satu judul utama per halaman, hierarki heading berurutan, dan teks Indonesia langsung.
- Gunakan label sesuai hasil tindakan. Bedakan membuka detail, mengunduh materi, menampilkan rekomendasi, dan membuka draf email.
- Gunakan tombol untuk aksi dan tautan untuk perpindahan. Sediakan fokus terlihat, skip link, label input dan teks alternatif yang sesuai. Posisikan fokus kembali saat menu ditutup menggunakan Escape.
- Buat tata letak yang dapat beradaptasi terhadap layar kecil dan zoom. Gunakan kartu yang dapat membungkus teks panjang. Galeri harus bisa dijeda dan tetap dapat digunakan saat pengurangan gerakan aktif.
- Tampilkan pesan untuk bagian katalog yang kosong, pencarian tanpa hasil, format data yang salah, dan koneksi gagal. Pertahankan konten statis serta email pada kondisi tersebut.
- Gunakan Prospect Institute sebagai tolok ukur kualitas penyajian dan hierarki informasi. Pertahankan logo, palet, pesan, dan karakter OxyGen. Gunakan foto Prospect Institute hanya jika izin atau lisensinya sesuai.

## Arah visual redesign

- Gunakan fotografi berkualitas tinggi, ruang kosong yang proporsional, tipografi modern dan terbaca, serta komposisi editorial dengan hierarki yang jelas.
- Sesuaikan grid, urutan konten, dan crop gambar untuk desktop, tablet, dan ponsel. Tempatkan subjek utama agar tetap terlihat pada berbagai rasio.
- Gunakan animasi yang halus untuk membantu transisi dan orientasi. Hormati preferensi pengurangan gerak dan tampilkan konten sebelum animasi berjalan.
- Gunakan stok berlisensi sebagai ilustrasi sementara yang bisa diganti dengan dokumentasi asli OxyGen. Jangan gunakan stok sebagai bukti kegiatan asli OxyGen, profil anggota tim, dokumentasi klien, atau bukti capaian organisasi. Tampilkan label “Foto ilustrasi” pada konteks yang berpotensi menyesatkan.

## V2.3 · Penyempurnaan identitas visual

Header dan hero setelah penyempurnaan lanjutan memakai Emerald `#008F60`, Botanical `#087F65`, Ocean Teal `#07536D`, dan Lime `#D5F568`. Turunan hijau yang lebih gelap menjaga kontras teks putih di hero. Pada beranda dan hub, header transparan menyatu dengan gradasi horizontal hero. Mulai 50 piksel, lapisan gradasi yang sedikit lebih terang, blur 14 piksel, bayangan, dan border transparan muncul tanpa mengubah tinggi header. Transisi 300 ms mengikuti preferensi reduced motion. Halaman Tentang dan Privasi menggunakan permukaan terang dengan teks gelap. Logo asli tetap memakai bidang putih.

Tabel berikut mencatat pilihan desain V2.3 sebelum penyempurnaan header dan hero.

| Elemen | Keputusan desain |
|---|---|
| Palet Forest & Lime | Gunakan `--forest` (`#064E3B`), `--leaf` (`#388E3C`), dan `--lime` (`#A3E635`). Gradasi penuh menjadi aksen header. Hero dan footer memakai gradasi hijau gelap agar teks terang tetap terbaca. |
| Header dan navigasi | Gunakan latar hijau pucat bergradasi dengan teks gelap, sticky navigation, dan blur bila didukung. Latar opak tersedia sebagai fallback. Bidang putih di belakang logo membantu menjaga keterbacaan. |
| Tipografi | Outfit untuk heading, rentang 600–800 dengan default 700. Plus Jakarta Sans untuk isi dan kontrol, bobot 400–500 untuk teks biasa dan 500–600 untuk navigasi. Hindari kapitalisasi dekoratif dan spasi huruf yang lebar. |
| Tombol dan fokus | Gunakan radius `--control-radius`, aksen panah untuk CTA navigasi, peralihan hover yang singkat, dan outline fokus pada penggunaan keyboard. Gunakan outline lime pada latar gelap. |
| Bentuk organik | Gunakan bidang lengkung beropasitas rendah di hero dan Action Finder. Foto dan konten tetap mendapat prioritas visual. |

Token warna, font, bobot, radius, dan transisi berada di `editorial.css`. Struktur navigasi, galeri, katalog, dan formulir tetap memakai komponen dasar di `style.css` dan `extra.css`. Kedua font variabel disajikan sebagai WOFF2 Latin lokal dengan `font-display: swap`. Berkas lisensi disimpan bersama font di `assets/fonts/`. [Outfit di Google Fonts](https://fonts.google.com/specimen/Outfit) · [Plus Jakarta Sans di Google Fonts](https://fonts.google.com/specimen/Plus+Jakarta+Sans)

## Stok foto dan struktur aset

- Stok foto boleh digunakan sebagai aset visual sementara selama pengembangan dan redesign. Pilihan desain dapat mencakup foto dokumentasi OxyGen yang berizin serta stok foto gratis berkualitas tinggi.
- Gunakan Unsplash, Pexels, Pixabay, atau sumber lain dengan lisensi yang jelas dan sesuai untuk situs publik. Periksa lisensi setiap foto dan penuhi kewajiban atribusi yang berlaku.
- Gunakan stok foto untuk melengkapi Hero banner, Homepage, About Us, OxyGen Academy, Oxygen Reaction, OxyGen Lab, Services, Expertise, Insights, Publications, Events, Impact Center, dan Contact.
- Prioritaskan tema lingkungan, konservasi, penelitian, laboratorium kimia, edukasi, pengelolaan limbah, ekonomi sirkular, energi terbarukan, dan pemberdayaan masyarakat. Sajikan stok foto sebagai ilustrasi dan hindari kesan bahwa foto tersebut mendokumentasikan kegiatan, tim, atau mitra OxyGen.
- Unduh hanya foto yang lisensinya mengizinkan penyimpanan lokal dan publikasi. Sajikan dari folder `assets/` agar situs tidak bergantung pada URL gambar eksternal. Optimalkan ke WebP atau AVIF jika perangkat yang tersedia mendukungnya.
- Gunakan struktur berikut untuk aset baru. Sumber foto dicatat terpisah jika gambar ditempatkan di folder sesuai penggunaannya.

  | Folder | Penggunaan |
  |---|---|
  | `assets/original/` | Foto dan aset asli OxyGen |
  | `assets/stock/` | Stok foto berlisensi |
  | `assets/hero/` | Gambar hero |
  | `assets/services/` | Gambar layanan |
  | `assets/programs/` | Gambar program |
  | `assets/insights/` | Gambar artikel dan materi Insights |
  | `assets/placeholders/` | Gambar pengganti sementara |
  | `assets/icons/` | Ikon situs |

- Pertahankan seluruh foto asli OxyGen sebagai dokumentasi organisasi. Sebelum memindahkan atau menghapus aset lama, periksa dan perbarui seluruh referensi terkait, termasuk preload dan varian responsif. Pertahankan jalur publik lama jika kompatibilitasnya belum dapat dipastikan.
- Ikuti [IMAGE_GUIDE.md](IMAGE_GUIDE.md) untuk nama file deskriptif, rasio, ukuran, dan proses penggantian gambar. Catat sumber serta lokasi tayang di [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
- Beri gambar teks alternatif yang sesuai, dimensi intrinsik, serta lazy loading di luar area tampilan awal. Pastikan gambar tampil melalui Live Server dan verifikasi GitHub Pages setelah deployment disetujui.
