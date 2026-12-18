# Laporan deployment CMS V2.7

[Uji koneksi 50294984278](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50294984278) berhasil. Worker produksi menggunakan token dispatch dan memicu [job verify 50295176534](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50295176534) pada main. Identitas OIDC serta tanda tangan tantangan acak terverifikasi. Job publish dilewati. [Build Pages 50295029446](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50295029446) berhasil untuk SHA 6368c30. Pengujian ini tidak mengirim isi draf atau mengubah artikel. Login pemilik dan push artikel nyata dari tombol Studio belum diuji.

## Rilis 18 Desember 2026 · Super Admin

[Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) memakai Worker 49e30c39-8cd5-4a57-b541-6ff3a6aeb429 dari c57c06c. Trafik 100%. Situs publik tetap di [main 6368c30](https://github.com/oxygengeneration/oxygengeneration.github.io/commit/6368c30) dengan perubahan workflow saja terhadap a60d1a9. [Deployment Pages](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50288305403) berhasil. Dua belas berkas cocok byte demi byte termasuk kelima artikel. Salinan sebelum integrasi tombol tersimpan sebagai tag oxygen-before-direct-dev dan oxygen-before-direct-main. Worker sebelumnya 7e9ff8bc-682b-4216-8c98-82713cf68ad8.

Pengujian Chrome dengan draf lokal memeriksa tombol Simpan & Publikasikan dalam mode tunggal, perpindahan dari mode tim, dan pencegahan klik ganda. Endpoint tanpa sesi untuk state, aset Studio dan permintaan publikasi mengembalikan 401. Secret dispatch tersedia. Percobaan awal OIDC ditolak dengan 403 karena workerd menolak opsi redirect error. Uji terpisah di Miniflare mereproduksi kegagalan dan memverifikasi perbaikan mode manual dengan penolakan redirect. Generator, validasi CMS dan uji pengiriman di klon sementara lulus setelah pengemasan ulang.

## Riwayat 17 Desember 2026

Sumber teruji e9faf09, main e5862e3 dan Worker 326047ae-4228-4878-aa94-fd998498b144. [Hasil Actions](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50074064932) membuktikan identitas OIDC asli dan akses permintaan build Pages memakai GITHUB_TOKEN. [Deployment Pages](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50074360268) berhasil. Versi Worker baru menerima 100% trafik.

Beranda, katalog, dua halaman indeks atau data Insights, lima artikel, sitemap, robots.txt dan verifikasi Google cocok dengan main. Studio HTTP 200. Data privat tanpa sesi HTTP 401. Jalur publikasi dan pickup HTTP 404 selama token belum ada. Simulasi rollback tiga revisi, validasi tanda tangan, tiket, otorisasi, browser, analitik, SEO dan jurnal lulus. Uji awal workflow lanjutan sempat mengalami kesalahan YAML yang diperbaiki sebelum merge.

Belum ada pengujian terautentikasi dari akun pemilik ke produksi. Lihat [rilis akhir](FINAL_RELEASE_V2.7.md) dan [aktivasi satu token](AUTOMATIC_PUBLICATION_GUIDE.md). Bagian berikut menyimpan konteks rilis sebelumnya.

## Riwayat deployment awal

[GitHub Pages run 50069172940](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50069172940) selesai sukses untuk main 9cb18cf. Situs merespons HTTP 200. Worker oxygen-cms versi 5d85e515-f2e1-48a5-89ca-4105e6a11fe5 menerima 100% trafik dari paket development f8d141b. GET baru ke /actions/publish mengembalikan 404 Nonaktif. Akses tanpa sesi ke /state, /studio.js dan /seed.json menghasilkan 401. Secret OAuth, ROLES dan SIGNING_KEY tetap terpasang. Indeks active_release, one_success dan release_history terkonfirmasi di D1. Keberhasilan deployment teknis ini belum membuktikan alur publikasi artikel melalui dashboard.

## Status

Setelah pengguna menegaskan izin rilis, GitHub menerima commit development 0aa4a4b dan main 9cb18cf secara atomik. Perubahan main hanya .github/workflows/oxygen-publish.yml. GitHub melaporkan workflow aktif. Titik pemulihan D1 tersedia. Migrasi menambah action_jobs, releases, editorial_modes dan indeks tanpa mengubah isi tabel lama. Pengiriman otomatis dari Studio masih menunggu konfigurasi secret.

## Temuan daring

Repositori publik menggunakan main sebagai default dan memiliki Pages. Worker lama memiliki secret untuk OAuth, peran dan SIGNING_KEY. ACTIONS_DISPATCH_TOKEN serta ACTIONS_PICKUP_KEY belum ada. Tabel sesi, batas akses, revisi, media dan records sudah ada. Tabel antrean, riwayat dan mode belum ada saat audit awal. Nilai secret tidak dibaca. Konfigurasi secret Actions, kebijakan branch dan sumber Pages di Settings belum terverifikasi.

HTTP 200 pada beranda, insights.html, sitemap.xml, data/articles.json, robots.txt, file verifikasi Google dan halaman masuk Studio. GET tanpa sesi ke /state, /seed.json dan /actions/publish menghasilkan 401. Studio mengirim no-store dan noindex, nofollow, noarchive. Hasil ini menguji versi sebelum deployment.

## Pengujian

- Lulus dengan SQLite sementara dan GitHub simulasi untuk OAuth, peran, sesi, CSRF, foto, revisi, persetujuan, mode tunggal, token ditolak, tiket sekali pakai, tanda tangan dan status.
- Lulus di klon sementara untuk pembuatan dua commit, pengulangan tanpa commit baru, rilis artikel kedua dan generator katalog. Pengujian tidak mengirim push ke GitHub.
- Chrome lulus tujuh lebar dan dua tema, tinjauan, katalog, foto, galeri serta pratinjau. Analitik simulasi lulus 14 halaman dan 11 event. Regresi portal ilmiah, SEO, generator, tautan, indeks dan Oxy AI diuji lokal.
- Wrangler dry-run lulus. Miniflare gagal memulai dari direktori klon sementara. Paket Worker yang sama lulus dari direktori cms proyek dengan D1 memori dan OAuth simulasi.
- Belum diuji dengan akun Super Admin sebenarnya, pengiriman Actions langsung, propagasi Pages, rollback produksi, pembatasan kuota penyedia atau penagihan akun. Tidak ada data uji di D1 produksi.

## Urutan aktivasi

1. Pertahankan commit teknis pada development dan pohon publik pada main. Periksa bahwa hanya definisi workflow yang berubah di main.
2. Pastikan pemulihan D1 tersedia. Migrasi cms/actions/publication.sql sudah diterapkan pada oxygen-cms-db. Gunakan Worker oxygen-cms yang sudah ada, kemas dengan node cms/pack.mjs dari development bersih dan deploy dengan publikasi tetap nonaktif.
3. Ikuti [panduan secret](AUTOMATIC_PUBLICATION_GUIDE.md). Uji publikasi pertama hanya dengan materi yang disetujui. Jangan anggap dispatch sebagai keberhasilan.
4. Pantau GitHub Actions, HTTP publik dan riwayat Studio. Jika terjadi gangguan, hentikan dispatch dan ikuti prosedur pemulihan pada panduan.

Tidak ada layanan berbayar atau dependensi baru yang diaktifkan. Anggaran tetap Rp0. Status tagihan aktual belum diperiksa.
