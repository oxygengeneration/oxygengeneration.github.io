# Editorial Studio OxyGen

Gunakan Node.js 22.18 atau versi kompatibel dari root proyek di development. Tidak ada proses instalasi. Jalankan masing-masing di terminal terpisah.

```powershell
node tools/studio.mjs
node tools/preview-insights.mjs
```

Jika Node tidak ada di PATH, jalankan executable Node yang tersedia dengan operator PowerShell `&` dan jalur lengkap. Buka [Studio](http://127.0.0.1:5515/) dan [situs](http://127.0.0.1:5514/index.html). Hentikan masing-masing dengan Ctrl+C. Gunakan komputer pribadi tepercaya. Studio hanya mendengarkan 127.0.0.1, memeriksa Host, Origin dan token permintaan tulis. Ini alat satu pengguna tanpa login, enkripsi penyimpanan atau isolasi pengguna lokal. Jangan teruskan port ke jaringan.

## Menulis dan merevisi

1. Dashboard menghitung naskah terbit, slug draf dan gambar raster dari disk. Gunakan pencarian atau filter status. Pilih **Artikel baru** dan format atau **Sunting** untuk membuat revisi. Gunakan slug huruf kecil, angka dan tanda hubung. Slug terkunci setelah disimpan. Untuk koreksi pertahankan slug dan tanggal awal, lalu perbarui tanggal perubahan.
2. Pilih program, kategori dan tag. Masukkan penulis, profil, peninjau bila ada, tanggal Jakarta dan ringkasan. Gunakan subjudul `##` dan ikuti [sintaks](CONTENT_TEMPLATES.md). Persetujuan hak publikasi harus mencakup penulis, materi dan potret.
3. Di **Media** cari foto menurut nama atau slug artikel. Pilih WebP sampul, isi deskripsi, takarir dan kredit. Centang ilustrasi untuk stok dan tulis “Foto ilustrasi” pada takarir. Gunakan **Pilih foto di Media** lalu **Tambah ke galeri**. Isi alt, takarir dan kredit setiap foto. Tambahkan referensi dengan judul, URL HTTPS atau DOI. Studio mengubah isian ke format JSON artikel. Lihat [kontrak metadata](ARTICLE_PUBLISHING_GUIDE.md). Kolom PDF hanya untuk dokumen lokal yang disetujui.
4. **Simpan draf** menyimpan revisi Markdown baru di `~/.oxygen-studio/drafts/` di luar situs. Setiap versi memakai waktu dan ID acak. Versi terbaru per slug tampil di Studio. Pilih waktu pada **Riwayat revisi** lalu **Buka revisi** untuk memuat versi sebelumnya. Periksa isinya dan simpan lagi untuk membuat revisi baru. Versi terdahulu tetap tersedia. Bila konflik, salin perubahan belum tersimpan ke tempat privat lalu muat ulang draf terbaru. Hindari data personal, rahasia penelitian, kunci dan invensi. Jangan menaruh draf di Git, folder output atau direktori yang disajikan Live Server.
5. **Validasi & pratinjau** memeriksa kandidat menggunakan validator generator. Pratinjau menggunakan templat artikel dengan penanda demo, tanpa skrip, navigasi aktif atau artikel terkait. Uji ukuran ponsel dan tema gelap. Simpan kembali setelah menyunting. Peninjauan manual tetap diperlukan.
6. Setelah persetujuan nyata, centang konfirmasi dan **Ekspor Markdown final** ke folder unduhan privat. Tindakan ini membuat salinan siap terbit. Studio tidak mengubah sumber publik. Bandingkan berkas dengan versi lama, pastikan namanya tepat `<slug>.md`, lalu tempatkan hanya salinan yang disetujui di `articles/`. Revisi lokal tetap tersimpan. Jangan masukkan simulasi.
7. Jalankan `node tools/build-insights.mjs` dan [pengujian](TESTING.md). Periksa tiga terbaru, arsip, tautan artikel, program, pencarian, Oxy AI, RSS dan sitemap. Tinjau diff termasuk seluruh berkas baru, lalu minta persetujuan terpisah untuk commit, push, merge dan deployment.

## Menyiapkan foto

Gunakan Media untuk JPEG, PNG dan WebP hingga 12 MiB dan 40 megapiksel. Masukkan nama dasar deskriptif. Browser memeriksa tipe dan tanda tangan, mendekode gambar lalu membuat salinan WebP tanpa memperbesar, maksimal 1600 dan 640 piksel. Unduh tiap hasil. Periksa izin, orientasi, keterbacaan, wajah, informasi sensitif dan metadata sebelum menempatkan turunan di `assets/insights/`. Jangan menyalin sumber kamera privat. Pertahankan pasangan nama lebar yang dihasilkan. Simpan draf sebelum memuat ulang Studio. Catat sumber, hak, pemetaan, teks alternatif dan takarir sesuai [panduan gambar](IMAGE_GUIDE.md).

## Menyiapkan publikasi

Buka **Publikasi** dan pilih **Publikasi baru** atau **Sunting metadata**. Isi kolom bertanda bintang. Pilih hanya dokumen lokal yang sudah diizinkan untuk publik. Formulir tidak menerima unggahan berkas. Daftar dokumen bersumber dari resources/ ketika Studio memuat data. Gunakan nama huruf kecil dan tanda hubung tanpa spasi. Setelah peninjauan, centang persetujuan dan ekspor entri JSON. Formulir ini tidak menyimpan draf publikasi setelah tab ditutup.

Periksa satu objek hasil unduhan dan tambahkan ke array data/content.json atau ganti entri dengan slug yang sama untuk revisi. Jangan mengganti seluruh katalog dengan satu objek. Jalankan generator, lalu `node tools/build-insights.mjs --check` dan pemeriksaan browser. Pemeriksaan penanda awal dan akhir PDF tidak membuktikan berkas aman atau dapat dibaca.

## Kerangka repositori riset

Bagian Publikasi membaca katalog yang sama dengan situs. Salin kerangka berikut ke ruang kerja privat. Isi hanya fakta yang dapat diperiksa. Hapus properti opsional yang tidak tersedia. Jangan menyalin kerangka kosong ke data publik.

```json
{
  "kind": "publications", "approved": false, "slug": "", "title": "",
  "category": "", "topic": "", "year": "", "program": "", "author": "",
  "summary": "", "abstract": "", "body": "", "doi": "", "sourceUrl": "", "url": ""
}
```

Pilih Laporan, Modul, Artikel ilmiah, Panduan atau Policy brief. Tahun berupa empat digit dalam string. Gunakan DOI tanpa awalan URL, sumber HTTPS dan jalur PDF lokal di resources/ bila tersedia. Periksa lisensi dan isi PDF. Setelah redaksi menyetujui, atur approved menjadi true pada salinan final, tambahkan ke array `data/content.json`, jalankan generator, lalu uji filter, halaman detail dan unduhan. JSON di repositori publik dapat dibaca siapa saja.
