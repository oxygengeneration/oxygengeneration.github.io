# Editorial Studio OxyGen

Untuk editor visual dan alur tiga peran V2.6, lihat [panduan pemula](CMS_USER_GUIDE.md). Perintah berikut menjalankan editor satu pengguna di komputer lokal.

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

## V2.7 · Scientific Journals

Buka [Scientific Journals](http://127.0.0.1:5515/#telaah) setelah menjalankan `node tools/studio.mjs`. Klik **+ New**, masukkan kode uji MS-001, isi judul dan penulis contoh serta catatan, lalu simpan Pengajuan. Gunakan menu Manuscripts untuk memilih kode. Reviewers membuka catatan penelaahan, sedangkan Volumes & Issues membuka metadata edisi. Isi metadata sebelum menyimpan tahap. Pilih Skrining, Telaah dengan konfirmasi bebas konflik, Revisi bila perlu, kemudian Terima atau Tolak. Sesudah Terima, simulasikan Penyuntingan, Terbit dan Arsip.

Hanya gunakan data uji. Semua status termasuk Terbit merupakan simulasi. Tidak ada pengiriman, bukti peer review, unggahan berkas, atau perubahan website. Studio lokal menyimpan JSON tanpa enkripsi di `.oxygen-studio/drafts` di luar proyek. Kode Worker yang belum diterapkan membatasi modul untuk Editor dan Super Admin dalam records D1 terpisah secara logis.

### Portal publik

Pratinjau dengan `node tools/preview-insights.mjs` di [Research & Publications](http://127.0.0.1:5514/research.html). Edit sumber tampilan di `tools/research.view`. Hanya masukkan metadata yang sudah resmi terbuka ke `data/research.json`. Setiap entri memerlukan slug unik, title, authors (daftar), date (YYYY-MM-DD), topic, abstract, keywords (daftar), status published, approved true, dan confidential false. Bidang opsional meliputi issue, doi dan pdf lokal di resources. Penanda persetujuan merupakan deklarasi pengelola. Verifikasi keputusan dan izin secara manual sebelum memasukkan data.

Jalankan `node tools/build-research.mjs` dari root untuk memperbarui katalog, halaman research/slug.html, manifest dan sitemap. Periksa perubahan termasuk berkas PDF di manifest sebelum rilis. Edisi karya terbaru menjadi Current Issue. Karya tanpa edisi tetap muncul dalam katalog.

Tanpa entri resmi, tiga contoh konsep ditampilkan tanpa indeks mesin pencari dan tanpa data sitasi ilmiah terstruktur. Ketika katalog resmi terisi, contoh diganti otomatis. Bidang tambahan opsional meliputi affiliations dan orcids (daftar sejajar authors dengan null bila kosong), tanggal received, revised, accepted serta sections berupa objek teks dengan nama bagian persis seperti di halaman detail.

## Pratinjau SEO

Buka Artikel → Sunting. Isi judul SEO dan meta description opsional. Canonical otomatis mengikuti slug. Gunakan tag untuk pengelompokan dan isi teks alternatif sesuai foto. Buka SEO · Pratinjau Google dan media sosial. Ikuti [daftar periksa](SEO_CHECKLIST.md) sebelum publikasi.
