# OxyGen V2.6 · Laporan pengembangan 16 Desember 2026

Pemilik mengonfirmasi login GitHub produksi berhasil dan dashboard menampilkan peran Super Admin. Pengujian Editor dan Penulis memakai simulasi lokal.

[Worker CMS](https://oxygen-cms.oxygenreactiono2.workers.dev/) diterbitkan terpisah dari situs publik GitHub Pages V2.5. Versi aktif `8d5b92f0-c397-460f-9213-146ec5f4b890`. Versi sebelum aktivasi `0ad23f45-6572-491e-b17f-594043e5259d`. Tidak ada perubahan branch produksi GitHub, pembuatan resource tambahan, atau aktivasi billing.

## Implementasi

- Dashboard, sidebar, font, dua tema dan responsivitas menggunakan ulang tools/studio.view, tools/studio.css dan tools/studio.js. Editor mendukung penyuntingan visual paragraf dan subjudul, toolbar Markdown dan tampilan langsung.
- [Worker](cms/worker.mjs) dan [autentikasi](cms/auth.mjs) memisahkan login GitHub OAuth dari hak Git. State sekali pakai, PKCE, ID numerik, sesi dengan ID tersimpan sebagai hash, cookie HttpOnly, Secure dan SameSite=Lax, pemeriksaan origin dan CSRF, CSP serta pembatasan permintaan diterapkan pada backend.
- [Skema privat](cms/schema.sql) menyimpan versi, pemilik, tindakan, foto dan katalog. Perubahan memakai revisi induk unik untuk mencegah penimpaan. Penulis hanya dapat mengakses draf sendiri. Redaktur yang menyimpan isi tidak dapat menyetujui naskah tersebut.
- [Validasi konten](cms/content.mjs) membatasi metadata, URL, ukuran dan struktur WebP. Foto privat memakai nama khusus dan unggahan dibatasi 512 KiB per ukuran. Paket foto maksimum 2 MiB. Batas awal 100 slug dan 300 unggahan. Pemeriksaan format tidak membuktikan hak pakai atau keamanan isi foto.
- [Penerbit](cms/release.mjs) memeriksa paket ECDSA dan membangun salinan sementara. Mode publikasi memerlukan operator Git, izin eksplisit, basis sumber sinkron dan push atomik. Perubahan katalog dikelola privat dan dipindahkan melalui tinjauan manual. [Panduan penyiapan](CMS_SETUP_GUIDE.md) memuat evaluasi Decap dan prosedur pemulihan.

## Bukti visual

Tangkapan Chrome menggunakan simulasi Super Admin, satu naskah contoh sementara dan 40 WebP yang terdaftar sebagai aset publik. Studio lokal dapat menghitung lebih banyak foto karena membaca folder aset komputer. Tidak ada akun pengguna nyata pada tangkapan.

| Ukuran | Terang | Gelap |
|---|---|---|
| Desktop 1440 px | [Lihat gambar](docs/v2.6-studio-1440-light.png) | [Lihat gambar](docs/v2.6-studio-1440-dark.png) |
| Ponsel 390 px | [Lihat gambar](docs/v2.6-studio-390-light.png) | [Lihat gambar](docs/v2.6-studio-390-dark.png) |

## Verifikasi dan batasan

Simulasi pertukaran OAuth dan SQLite sementara lulus untuk tiga peran, ID tak terdaftar, callback tidak valid dan penggunaan ulang, sesi kedaluwarsa, pencabutan akses, logout, CSRF, konflik, akses lintas penulis, tipe foto, pengelolaan katalog, pembatasan, tinjauan independen dan manipulasi paket. Paket sah melewati generator dan pemeriksaan konsistensi dalam klon lokal. Tidak ada pengiriman ke GitHub.

Chrome lulus pada tujuh ukuran dalam dua tema untuk dashboard. Uji interaksi meliputi penyuntingan langsung, pratinjau, persetujuan dan penambahan program. Suite Studio V2.5, generator, GA4 simulasi, Chrome normal serta reduced-motion juga lulus. [Langkah pengujian](TESTING.md).

Wrangler 4.173.1 memverifikasi binding DB, ASSETS, ORIGIN dan empat nama secret. Migrasi membuat lima tabel dan tiga indeks pada D1 yang sudah ada. Pengujian workerd menemukan ketidakcocokan opsi redirect yang diperbaiki dengan mode manual dan pemeriksaan respons. Tanpa sesi, beranda mengembalikan HTTP 200 dan akses state, skrip, seed serta foto menghasilkan 401. Pengujian tiga akun nyata, pemulihan database dan push artikel belum dilakukan. [Panduan pengguna](CMS_USER_GUIDE.md).
