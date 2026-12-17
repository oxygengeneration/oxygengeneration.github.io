# Panduan pengembangan OxyGen

- Untuk rilis CMS V2.7 ikuti AUTOMATIC_PUBLICATION_GUIDE.md. Uji database dalam memori dan rilis di klon sementara. Verifikasi OIDC GitHub, SHA build Pages dan isi publik sebelum menyatakan sukses. Gunakan GITHUB_TOKEN di runner serta token dispatch khusus satu repositori di Worker. Pertahankan workflow oxygen-publish.yml pada pohon main, kredensial di penyimpanan secret dan pemisahan naskah ilmiah.

Rujukan ruang lingkup V2.2 tersedia di [OXYGEN_MASTER_PROMPT_V2.2.md](OXYGEN_MASTER_PROMPT_V2.2.md). Gunakan [ROADMAP.md](ROADMAP.md) untuk status pelaksanaan.

- Pertahankan HTML, CSS, JavaScript, dan JSON statis yang dapat berjalan di GitHub Pages dari root repositori tanpa proses build.
- Kerjakan perubahan di branch pengembangan. Commit, push, merge, dan deployment memerlukan persetujuan pengguna.
- Gunakan `data/content.json`, `assets/`, dan `resources/` sebagai sumber utama. Verifikasi kompatibilitas URL publik sebelum menghapus salinan lama dan pertahankan kedua logo.
- Pertahankan konten dan jalur kontak dasar saat skrip atau katalog gagal. Pastikan interaksi bisa dioperasikan dengan keyboard dan menghormati preferensi pengurangan animasi.
- Gunakan fakta dan dokumentasi yang telah diverifikasi. Jangan memasukkan kredensial, data pribadi, atau statistik rekaan. Jangan gunakan foto Prospect Institute tanpa izin atau lisensi yang sesuai.
- Jalankan pemeriksaan di `TESTING.md` setelah perubahan dan catat keterbatasan pengujian serta perubahan yang relevan di `CHANGELOG.md`.
- Minta persetujuan sebelum memasang dependensi. Gunakan bahasa Indonesia untuk laporan proyek.

## ZERO COST DEVELOPMENT

- Anggaran operasional pengembangan dan analitik adalah Rp0. Gunakan fitur gratis tanpa kartu kredit, akun penagihan atau langganan premium. Jika biaya atau batas gratis tidak dapat dipastikan, jangan aktifkan layanan tersebut. Lanjutkan pekerjaan lokal yang independen.
- Untuk analitik gunakan hanya Google Analytics 4 Standard dan Google Tag langsung. Jangan aktifkan Analytics 360, Google Ads, BigQuery berbayar, API berbayar, billing atau integrasi yang meminta metode pembayaran.
- Pertahankan persetujuan Basic Consent Mode, pengecualian lingkungan lokal dan draf, serta pembatasan data pribadi. Uji dengan simulasi tanpa mengirim event pengujian ke properti produksi.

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

- Pertahankan seluruh foto asli OxyGen sebagai dokumentasi organisasi. Sebelum memindahkan atau menghapus aset lama, inventarisasi dan perbarui seluruh referensi terkait di HTML, CSS, JavaScript, dan JSON, termasuk preload dan varian responsif. Pertahankan jalur publik lama jika kompatibilitasnya belum dapat dipastikan.
- Gunakan nama file deskriptif dan konsisten serta satu lokasi pengaturan gambar per konteks. Ikuti [IMAGE_GUIDE.md](IMAGE_GUIDE.md) untuk penamaan, ukuran, rasio, dan cara mengganti foto. Perbarui [IMAGE_CREDITS.md](IMAGE_CREDITS.md) saat aset ditambahkan atau diganti.
- Gunakan stok hanya sebagai ilustrasi. Jangan gunakan stok sebagai bukti kegiatan asli OxyGen, profil anggota tim, dokumentasi klien, atau bukti capaian organisasi. Tampilkan label “Foto ilustrasi” bila konteks bisa menimbulkan salah tafsir.
- Tambahkan atribut `alt` yang sesuai, `loading="lazy"` untuk gambar di luar area tampilan awal, serta `width` dan `height` untuk mengurangi pergeseran layout. Uji pemuatan gambar dan varian responsif di Live Server. Verifikasi kembali pada GitHub Pages setelah deployment disetujui.
