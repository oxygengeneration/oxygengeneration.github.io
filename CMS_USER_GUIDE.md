# Menggunakan OxyGen Editorial Studio

## Super Admin · Sunting dan langsung terbitkan

1. [Masuk dengan GitHub](https://oxygen-cms.oxygenreactiono2.workers.dev/), pilih Artikel lalu Sunting. Bila ada draf untuk artikel itu, buka drafnya. Untuk rilis lama yang sudah selesai, pilih Buka siklus baru.
2. Perbarui teks, gambar atau SEO. Periksa Validasi & pratinjau. Pilih Simpan draf bila belum ingin tayang.
3. Untuk berita atau esai foto gunakan **Simpan & Publikasikan**. Periksa judul pada dialog. Bila masih dalam mode tim, menyetujui dialog juga mengaktifkan mode tunggal untuk seluruh redaksi. Batalkan bila ingin mempertahankan persetujuan editor lain.
4. Riwayat publikasi terbuka setelah pengiriman. Tunggu Berhasil dipublikasikan lalu pilih Lihat Artikel. Bila gagal, buka tautan Actions dan gunakan Coba publikasikan lagi untuk revisi yang sama. Jangan menyimpan ulang hanya karena deployment belum selesai.

Tombol ini khusus Super Admin. Format penelitian dan naskah jurnal tetap mengikuti alur peninjauan. Bila tombol dinonaktifkan, periksa koneksi Worker mengikuti [panduan teknis](AUTOMATIC_PUBLICATION_GUIDE.md).

## V2.7 · Simpan, pratinjau dan publikasikan

Masuk melalui GitHub, pilih Artikel, buat artikel atau sunting draf. Isi slug, penulis, tanggal, metadata SEO, tag, isi dan kredit. Tekan **Simpan draf** pertama kali. Setelah itu perubahan draf dicoba simpan otomatis setelah 20 detik tanpa input di editor. Pastikan pesan tersimpan muncul. Periksa **Validasi & pratinjau** pada desktop dan ponsel. Pilih **Ajukan tinjauan**, minta editor lain menyetujui, lalu Super Admin memilih **Siapkan rilis**. Dalam mode tunggal, Super Admin dapat memilih **Siapkan langsung** untuk berita atau esai foto setelah konfirmasi.

Pemilik akun cukup mengatur satu token dispatch terbatas di Worker. Setelah [aktivasi](AUTOMATIC_PUBLICATION_GUIDE.md), tekan **Publikasikan** dan konfirmasi. Unduhan paket pada langkah lama hanya cadangan. Periksa **Riwayat publikasi** hingga berhasil, lalu **Lihat Artikel**. Jika gagal, periksa detail Actions sebelum mencoba ulang. Buka siklus baru untuk merevisi, pilih versi lama dan simpan kembali untuk rollback.

Katalog mendukung tinjauan program, agenda, layanan, keahlian, portofolio dan metadata publikasi nonilmiah. Arsip dan sampah hanya berlaku pada draf katalog. Profil, kontak dan SEO umum masih privat. Gunakan Scientific Journals untuk catatan penelaahan privat. Status Terbit di catatan jurnal tidak mengunggah naskah.

## V2.7 · Ganti atau potong foto sebagai Super Admin

1. Masuk ke [Studio daring](https://oxygen-cms.oxygenreactiono2.workers.dev/) dan pilih **Artikel → Sunting**. Jika sudah ada draf, buka drafnya. Kembalikan naskah yang sedang ditinjau ke draf sebelum menyunting.
2. Tekan **Edit atau ganti sampul** di dekat jalur sampul, atau **Edit atau ganti foto** pada foto galeri. Untuk membuat salinan tanpa menyunting artikel, buka **Media → Edit foto**.
3. Gunakan foto yang tampil, pilih foto lain dari Media atau pilih berkas perangkat. JPEG, PNG dan WebP dapat dibaca hingga 12 MiB dan 40 megapiksel. Gunakan foto yang memiliki izin. Transparansi diratakan ke putih.
4. Pilih rasio, misalnya 16:9 untuk sampul. Geser foto atau gunakan slider horizontal dan vertikal. Jika salah satu slider belum aktif, perbesar foto untuk menyediakan ruang geser. Gunakan tombol panah saat slider terfokus. **Atur ulang** memulihkan komposisi awal sumber yang dipilih.
5. Atur lebar dalam piksel. Tinggi mengikuti rasio. Batas keluaran 1600 × 2400 piksel tanpa memperbesar resolusi sumber. Jika WebP melebihi 512 KiB, perkecil lebar. Di atas 640 piksel, versi 640 piksel disimpan bersama salinan utama.
6. Pilih **Simpan salinan & gunakan**. Pastikan kredit, keterangan, teks alternatif dan status ilustrasi benar. Mengganti sumber mengosongkan kredit dan keterangan lama. Periksa pula kecocokannya setelah crop. Klik **Simpan draf**, lakukan pratinjau dan ajukan tinjauan. Menutup dialog dengan Batal atau Escape sebelum penyimpanan tidak mengubah foto.

Salinan disimpan di Media privat meskipun draf belum disimpan. Foto lama tetap tersedia. Halaman pembaca baru berubah setelah penerbitan. Versi lokal satu pengguna menyiapkan unduhan WebP. Tidak ada unggahan ke Cloudflare dari Studio lokal.

## Alamat dan akses

| Tujuan | Alamat | Ketersediaan |
|---|---|---|
| Situs pembaca | [OxyGen](https://oxygengeneration.github.io/) | Publik |
| Editor satu pengguna | [Studio lokal](http://127.0.0.1:5515/) | Di komputer yang menjalankan server |
| Pratinjau situs | [Preview](http://127.0.0.1:5514/index.html) | Saat server pratinjau dijalankan |
| Ruang redaksi daring | [Buka Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) | Aktif untuk anggota terdaftar |
| Login dan callback | `/login` dan `/callback` pada origin Studio | Mulai dari tombol Masuk dengan GitHub |

Untuk mencoba sekarang, buka PowerShell di root proyek pada branch development dan jalankan perintah berikut jika server belum berjalan.

```powershell
& 'C:\Program Files\Adobe\Adobe Photoshop 2026\node.exe' tools/studio.mjs
```

Buka Studio lokal. Jangan membuka akses ke jaringan atau membuat tunnel. Tekan Ctrl+C pada terminal server untuk menghentikannya. Editor lokal menyimpan draf di luar proyek dan menyediakan editor visual. Ikuti [panduan lokal](EDITORIAL_STUDIO_GUIDE.md) untuk ekspor. Akun, antrean tinjauan, unggah privat dan Katalog bersama memerlukan backend. Simulasi otomatis tersedia di [TESTING.md](TESTING.md).

## Masuk ke ruang redaksi

Pilih **Masuk dengan GitHub** dan pastikan halaman izin berada di github.com. Hanya akun yang didaftarkan pengelola dapat masuk. Jangan memberikan password, token, atau kunci melalui formulir Studio.

| Tindakan | Penulis | Editor | Super Admin |
|---|---|---|---|
| Buat dan ajukan draf | Milik sendiri | Semua | Semua |
| Lihat revisi dan unggah foto | Milik sendiri dan media publik | Semua | Semua |
| Kelola metadata katalog | Baca | Ya | Ya |
| Kembalikan atau setujui naskah | Tidak | Ya | Ya |
| Siapkan dan unduh paket rilis | Tidak | Tidak | Ya |

Penyimpan perubahan isi tidak dapat menyetujui naskah yang sama. Izin penerbitan Git tetap terpisah. Sesi berakhir setelah 30 menit. Simpan pekerjaan secara berkala dan klik **Keluar** setelah selesai.

## Artikel pertama

1. Klik **+ Artikel baru**. Gunakan slug pendek seperti `kebun-sekolah`. Slug terkunci setelah simpan. Untuk revisi artikel terbit, buka **Sunting** pada artikel tersebut.
2. Pilih format sebelum menulis karena kerangka dapat mengganti isi. Isi penulis, profil, ringkasan, tanggal, program, kategori, dan tag. Pisahkan tag dengan koma.
3. Pilih teks lalu gunakan **Subjudul**, **Tebal**, **Miring**, **Kutipan** atau **Daftar**. Paragraf biasa dan subjudul bisa diedit langsung di **Tampilan langsung**. Pertahankan satu subjudul tingkat dua. Masukkan referensi HTTPS yang telah diperiksa.
4. Buka **Media**. Gunakan foto berizin. Isi nama dasar baru, pilih foto, lalu **Siapkan turunan**. Di ruang daring unggah setiap ukuran yang dihasilkan. Pilih ukuran terbesar sebagai sampul. Tambahkan teks alternatif, keterangan dan kredit. Cantumkan “Foto ilustrasi” untuk stok.
5. Pilih **Simpan draf** lalu **Validasi & pratinjau**. Periksa ponsel dan desktop. Tampilan ringkas daring menyederhanakan format tabel, gambar, tautan dan grafik. Generator memeriksa hasil lengkap sebelum penerbitan.
6. Untuk memperbaiki kesalahan, pilih revisi terdahulu dan **Buka revisi**. Simpan sebagai versi baru. Jika ada konflik, muat ulang dan bandingkan dengan versi terbaru.
7. Klik **Ajukan tinjauan**. Editor lain memeriksa naskah dan izin, lalu memilih **Kembalikan ke draf** atau mencentang persetujuan dan memilih **Setujui revisi**. Kembalikan ke draf sebelum mengubah isi yang sudah diajukan.
8. Super Admin memeriksa persetujuan, mencentang konfirmasi dan memilih **Siapkan rilis** lalu **Unduh paket rilis**. Simpan paket di luar Git. Operator mengikuti [prosedur rilis](CMS_SETUP_GUIDE.md). Status siap rilis belum berarti artikel sudah tayang. Setelah sinkronisasi, gunakan **Buka siklus baru** untuk menyunting kembali.

## Katalog redaksi

Pilih **Katalog** untuk menambah atau mengubah program, agenda, kategori dan tag. Pilih **Publikasi** untuk memperbarui metadata dokumen yang diizinkan. Gunakan nama dan tanggal yang telah diverifikasi. Informasi ini dapat dilihat anggota redaksi. Jangan menyimpan dokumen internal, identitas pribadi atau naskah rahasia di katalog. Perubahan katalog memerlukan peninjauan terpisah sebelum dipindahkan ke situs publik.

Jika penyimpanan gagal atau kuota habis, simpan salinan naskah pada penyimpanan privat yang disetujui. Jangan menaruh draf dalam direktori proyek atau mengunggahnya ke GitHub.
