# OxyGen V2.7 · Rilis integrasi produksi

## Status 18 Desember 2026

Super Admin dapat memilih Simpan & Publikasikan untuk berita dan esai foto. Satu konfirmasi menjalankan validasi, penyimpanan draf, persiapan, dan permintaan publikasi. Jika mode tim aktif, dialog meminta persetujuan untuk mengganti mode redaksi ke tunggal. Tombol Simpan draf tetap privat.

| Komponen | Bukti |
|---|---|
| development | c57c06c, sumber paket Worker dengan perbaikan JWKS |
| main | 6368c30, hanya definisi workflow berubah |
| GitHub Actions | [Run 50288025919](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50288025919) berhasil memeriksa OIDC asli, simulasi di klon runner dan build baru berdasarkan SHA |
| Pages | [Run 50288305403](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50288305403) berhasil, 12 berkas produksi cocok dengan Git |
| Worker oxygen-cms | 49e30c39-8cd5-4a57-b541-6ff3a6aeb429, trafik 100% |
| D1 | oxygen-cms-db yang sudah ada, titik pemulihan dikonfirmasi. Draf dan revisi diuji di database sementara. Diagnostik mencatat pembatas permintaan di produksi |
| Anggaran | Rp0 tambahan. Tidak ada aktivasi penagihan. Tagihan aktual akun tidak diperiksa |

ACTIONS_DISPATCH_TOKEN, CLIENT_ID, CLIENT_SECRET, ROLES dan SIGNING_KEY tercatat di Worker. ORIGIN sama dengan alamat Studio. ACTIONS_PUBLISH disetel enabled. OXYGEN_PUSH_TOKEN dan rahasia pickup tidak diperlukan untuk publikasi. Endpoint publikasi menolak akses tanpa sesi dengan HTTP 401.

[Uji koneksi 50294984278](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50294984278) berhasil. Worker produksi menggunakan token dispatch dan memicu [job verify 50295176534](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50295176534) pada main. Identitas OIDC serta tanda tangan tantangan acak terverifikasi. Job publish dilewati. [Build Pages 50295029446](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50295029446) berhasil untuk SHA 6368c30. Pengujian ini tidak mengirim isi draf atau mengubah artikel. Login pemilik dan push artikel nyata dari tombol Studio belum diuji.

## Cara menggunakan

Masuk melalui GitHub, pilih Artikel dan sunting draf atau buat artikel. Simpan draf, periksa pratinjau dan ajukan tinjauan. Editor berbeda menyetujui, kemudian Super Admin menyiapkan rilis. Untuk berita dan esai foto dalam mode tunggal, Super Admin dapat menyiapkan langsung setelah konfirmasi. Sesudah aktivasi pilih Publikasikan dan ikuti Riwayat publikasi sampai selesai.

Untuk mengembalikan artikel, buka siklus baru, pulihkan versi pilihan, simpan, tinjau dan terbitkan sebagai revisi baru. Simulasi rollback mempertahankan tiga revisi. Untuk pemulihan teknis hentikan dispatch, kembalikan Worker ke 7e9ff8bc-682b-4216-8c98-82713cf68ad8 dan buat commit pemulihan berdasarkan tag oxygen-before-direct-dev dan oxygen-before-direct-main. Pertahankan histori dan tabel. Jangan melakukan force push.

## Panduan dan cakupan

[Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) · [Situs](https://oxygengeneration.github.io/) · [Panduan redaksi](CMS_USER_GUIDE.md) · [Aktivasi](AUTOMATIC_PUBLICATION_GUIDE.md) · [Audit](CMS_SECURITY_AUDIT.md) · [Deployment](CMS_DEPLOYMENT_REPORT.md)

Artikel, gambar WebP dan katalog terpilih memakai paket bertanda tangan, antrean dan verifikasi hasil Pages. Mode tunggal berlaku untuk berita dan esai foto. Mode tim memerlukan persetujuan terpisah. Markdown mendukung tabel, daftar, kutipan, tautan dan garis bawah. Pratinjau Studio bersifat ringkas. Autosave bekerja setelah draf pertama disimpan.

Cakupan parsial meliputi profil, kontak, SEO global, penghapusan dan arsip publik, PDF baru serta penerbitan jurnal ilmiah. Data privat tidak ikut rilis otomatis. Program dan layanan memperbarui katalog dinamis, sedangkan teks statis halaman tetap. Indeks artikel dan sitemap dihasilkan saat rilis. Pengetahuan statis Oxy AI tidak ditulis ulang. Katalog sumber dan jumlah artikel Studio berasal dari snapshot Worker ditambah revisi D1. Kemas ulang setelah perubahan teknis atau perubahan eksternal di Git.

Tidak ada aktivasi billing, pembuatan akun baru, penggantian OAuth atau publikasi simulasi. Operasi harian tanpa Git memerlukan validasi publikasi pertama dengan materi berizin.
