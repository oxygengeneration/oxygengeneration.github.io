# OxyGen V2.7 · Rilis integrasi produksi

## Status 17 Desember 2026

Workflow dan Worker sudah tayang. Publikasi dari tombol Studio menunggu satu secret milik pemilik akun, ACTIONS_DISPATCH_TOKEN. Belum ada artikel uji atau perubahan isi aktual yang diterbitkan.

| Komponen | Bukti |
|---|---|
| development | e9faf09, sumber paket Worker dan workflow teruji |
| main | e5862e3, hanya definisi workflow berubah |
| GitHub Actions | [Run 50074064932](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50074064932) berhasil memeriksa OIDC asli, simulasi di klon runner dan build baru berdasarkan SHA |
| Pages | [Run 50074360268](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/50074360268) berhasil, 12 berkas produksi cocok dengan Git |
| Worker oxygen-cms | 326047ae-4228-4878-aa94-fd998498b144, trafik 100% |
| D1 | oxygen-cms-db yang sudah ada, titik pemulihan dikonfirmasi. Pengujian tulis memakai database sementara |
| Anggaran | Rp0 tambahan. Tidak ada aktivasi penagihan. Tagihan aktual akun tidak diperiksa |

CLIENT_ID, CLIENT_SECRET, ROLES dan SIGNING_KEY tercatat di Worker. ORIGIN sama dengan alamat Studio. ACTIONS_PUBLISH disetel enabled. OXYGEN_PUSH_TOKEN dan rahasia pickup tidak diperlukan untuk publikasi. Akses pengiriman masih ditolak tanpa token dispatch. Login administrator nyata, kecocokan kunci produksi saat penandatanganan, push konten oleh runner serta publikasi dari dashboard hingga hasil online masih harus dibuktikan dengan artikel berizin.

## Cara menggunakan

Masuk melalui GitHub, pilih Artikel dan sunting draf atau buat artikel. Simpan draf, periksa pratinjau dan ajukan tinjauan. Editor berbeda menyetujui, kemudian Super Admin menyiapkan rilis. Untuk berita dan esai foto dalam mode tunggal, Super Admin dapat menyiapkan langsung setelah konfirmasi. Sesudah aktivasi pilih Publikasikan dan ikuti Riwayat publikasi sampai selesai.

Untuk mengembalikan artikel, buka siklus baru, pulihkan versi pilihan, simpan, tinjau dan terbitkan sebagai revisi baru. Simulasi rollback mempertahankan tiga revisi. Untuk pemulihan teknis hentikan dispatch, kembalikan Worker ke 5d85e515-f2e1-48a5-89ca-4105e6a11fe5 dan buat commit pemulihan berdasarkan tag oxygen-v27-stable-development dan oxygen-v27-stable-main. Pertahankan histori dan tabel. Jangan melakukan force push.

## Panduan dan cakupan

[Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) · [Situs](https://oxygengeneration.github.io/) · [Panduan redaksi](CMS_USER_GUIDE.md) · [Aktivasi](AUTOMATIC_PUBLICATION_GUIDE.md) · [Audit](CMS_SECURITY_AUDIT.md) · [Deployment](CMS_DEPLOYMENT_REPORT.md)

Artikel, gambar WebP dan katalog terpilih memakai paket bertanda tangan, antrean dan verifikasi hasil Pages. Mode tunggal berlaku untuk berita dan esai foto. Mode tim memerlukan persetujuan terpisah. Markdown mendukung tabel, daftar, kutipan, tautan dan garis bawah. Pratinjau Studio bersifat ringkas. Autosave bekerja setelah draf pertama disimpan.

Cakupan parsial meliputi profil, kontak, SEO global, penghapusan dan arsip publik, PDF baru serta penerbitan jurnal ilmiah. Data privat tidak ikut rilis otomatis. Program dan layanan memperbarui katalog dinamis, sedangkan teks statis halaman tetap. Indeks artikel dan sitemap dihasilkan saat rilis. Pengetahuan statis Oxy AI tidak ditulis ulang. Katalog sumber dan jumlah artikel Studio berasal dari snapshot Worker ditambah revisi D1. Kemas ulang setelah perubahan teknis atau perubahan eksternal di Git.

Tidak ada aktivasi billing, pembuatan akun baru, penggantian OAuth atau publikasi simulasi. Operasi harian tanpa Git memerlukan konfigurasi token dispatch dan validasi daring pertama.
