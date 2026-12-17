# Strategi visibilitas Oxygen Generation

Tujuan utama adalah membantu orang yang mencari Oxygen Generation menemukan situs organisasi, membedakannya dari hasil tentang produksi oksigen, lalu memilih program atau bahan baca yang tepat. Ukur performa pencarian merek terpisah dari penemuan topik baru.

## Identitas dan jalur pembaca

Gunakan Oxygen Generation (OxyGen) pada perkenalan pertama. Pertahankan Oxygen Generation Movement sebagai identitas gerakan. Oxygen Generation Indonesia dan Oxygen Generation Environmental Movement menjadi variasi pencarian dan nama alternatif di data terstruktur. Keduanya tidak menyatakan keberadaan badan hukum lain. Gunakan nama program sesuai ejaan resmi di [peta kata kunci](KEYWORD_MAPPING.md).

Beranda memperkenalkan gerakan dan mengarah ke Tentang. [Topik lingkungan](topik.html) menghubungkan pertanyaan pembaca ke arsip, program dan ruang ilmiah. Setiap artikel memakai judul spesifik, ringkasan, tautan yang menjelaskan tujuannya, dan teks alternatif sesuai foto. Jangan menyalin daftar semua variasi merek ke setiap halaman.

Pertahankan satu alamat utama per karya. Jika sebuah detail katalog sering mendapat impresi tetapi sulit dirayapi, periksa HTML yang dirender di Inspeksi URL. Pertimbangkan halaman statis khusus jika tersedia isi mandiri yang cukup, lalu satukan tautan, canonical dan sitemap. Hindari halaman tipis yang berbeda hanya pada kata kunci. Ikuti [panduan canonical Google](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Prosedur pemantauan Search Console

1. Gunakan properti yang sudah diverifikasi untuk https://oxygengeneration.github.io/. Pastikan alamatnya tepat. Sebelum rilis, ekspor laporan kinerja 28 hari penuh terakhir sebagai pembanding. Simpan ekspor secara privat di luar repositori.
2. Setelah rilis disetujui dan diverifikasi, periksa status sitemap.xml di menu Peta Situs. Gunakan Inspeksi URL untuk beranda, Tentang, topik, satu artikel, satu detail katalog, dan portal ilmiah. Bandingkan canonical yang dinyatakan dengan pilihan Google. Periksa HTML hasil uji langsung khususnya untuk katalog. Jangan meminta pengindeksan halaman konsep atau admin.
3. Pada Kinerja → Hasil penelusuran, pilih jenis Web. Bandingkan 28 hari penuh dengan 28 hari sebelumnya. Aktifkan empat metrik dan buka tab Kueri, Halaman, Negara dan Perangkat. Periksa Indonesia secara terpisah. Catat rentang, filter dan tanggal perubahan.
4. Untuk kueri merek, gunakan filter Kueri → Kustom (regex) dengan ekspresi berikut. Periksa juga kueri persis `oxygen generation`. Tinjau hasil secara manual karena istilah tersebut dapat merujuk pada teknologi produksi oksigen.

```text
(?i)(oxygen[ -]+generation|oxygen[ -]+(lab|academy|reaction)|oxygengeneration)
```

5. Tinjau kueri tunggal OxyGen secara terpisah karena huruf besar dan kecil tidak membedakan merek dari kata umum. Untuk analisis topik, gunakan filter tidak cocok dengan regex merek, kemudian kelompokkan per halaman. Jangan menjumlahkan semua baris kueri untuk merekonstruksi total karena sebagian kueri tidak dilaporkan.
6. Pada Pengindeksan → Halaman, pilih halaman dalam sitemap. Catat jumlah diindeks dan alasan pengecualian. Periksa URL penting yang belum diindeks. Pengecualian konsep, hasil pencarian dan halaman galat memang diharapkan. Worker menggunakan host lain dan tidak termasuk properti Pages.

| Metrik | Cara membaca | Tindakan |
|---|---|---|
| Impressions | Frekuensi hasil ditampilkan | Cari topik relevan yang mulai muncul |
| Clicks | Klik dari hasil penelusuran | Periksa halaman tujuan dan kesesuaian maksud pencari |
| CTR | Klik dibagi impresi × 100%, kosong jika impresi nol | Jika posisi stabil tetapi CTR turun, bandingkan judul, cuplikan dan perangkat |
| Average position | Rata-rata posisi hasil teratas untuk properti atau pengelompokan yang dipilih | Bandingkan kueri dan perangkat sejenis, angka lebih kecil umumnya lebih tinggi |
| Indexed pages | Jumlah halaman yang dilaporkan terindeks | Telusuri perubahan menurut alasan, sitemap dan canonical |
| Brand queries | Kueri yang relevan dengan nama organisasi dan program | Pantau klik dan impresi beranda serta perpindahan ke halaman program |

Gunakan [laporan kinerja](https://support.google.com/webmasters/answer/7576553) dan [laporan pengindeksan](https://support.google.com/webmasters/answer/7440203) mingguan setelah rilis, kemudian bulanan. Catat perubahan konten dan musiman. Jangan menganggap semua perubahan peringkat disebabkan satu revisi.

## Pengukuran dan biaya

Gunakan GA4 Standard yang ada hanya setelah persetujuan. Laporan organik GA4 dan klik Search Console dapat berbeda, termasuk akibat persetujuan, pemblokiran dan definisi sesi. Jangan mengirim kata kunci kolom pencarian, identitas atau isi draf ke GA4. Hindari backlink berbayar. Bila ada kolaborasi nyata, mintalah atribusi sumber yang akurat melalui prosedur organisasi. Semua proses di atas memakai fasilitas gratis.
