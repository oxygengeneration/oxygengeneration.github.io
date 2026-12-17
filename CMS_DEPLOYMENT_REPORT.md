# Laporan deployment CMS V2.7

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
