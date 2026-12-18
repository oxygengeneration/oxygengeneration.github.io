# Publikasi otomatis OxyGen V2.7

Gunakan [Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) dan [repositori OxyGen](https://github.com/oxygengeneration/oxygengeneration.github.io). Jangan kirim token, kunci privat atau kredensial melalui chat, log, Git maupun dokumen.

## Operasi harian

Token sudah terdaftar di Worker. Super Admin dapat membuka Artikel → Sunting → Simpan & Publikasikan. Untuk berita dan esai foto, periksa judul dan konfirmasi mode tunggal bila diminta. Status berhasil hanya muncul setelah pemeriksaan GitHub dan hasil publik. Pilih Simpan draf untuk menunda publikasi.

## Aktivasi ulang atau rotasi oleh pemilik akun

1. Buka [Fine-grained personal access token](https://github.com/settings/personal-access-tokens/new). Isi nama OxyGen Studio dispatch. Pilih pemilik oxygengeneration, masa berlaku terbatas dan **Only select repositories**. Pilih hanya **oxygengeneration.github.io**.
2. Di Repository permissions pilih **Actions → Read and write**. Biarkan Metadata baca bawaan. Jangan tambahkan izin Contents, Pages, Administration, Workflows atau akses akun. Jika ada persetujuan organisasi, tunggu hingga status aktif.
3. Buka Cloudflare → Workers & Pages → oxygen-cms → Settings → Variables and Secrets. Tambah tipe Secret bernama ACTIONS_DISPATCH_TOKEN dan simpan token di sana. Pastikan ACTIONS_PUBLISH bertipe Text bernilai enabled dan ACTIONS_REVIEW tidak aktif. Simpan dan deploy konfigurasi. Pertahankan ORIGIN, ROLES, CLIENT_ID, CLIENT_SECRET, SIGNING_KEY dan binding D1.
4. Masuk ulang sebagai Super Admin. Saat revisi siap rilis, tombol Publikasikan tersedia jika konfigurasi dan pasangan kunci cocok. Gunakan hanya artikel nyata dengan izin tayang. Periksa riwayat sampai berhasil. Permintaan 202 hanya berarti masuk antrean.

## Infrastruktur dan izin

Settings → Pages tetap menggunakan main dan /(root). Pertahankan runner standar gratis, repositori publik, proteksi branch serta pengguna tepercaya untuk generator dan workflow. Perubahan pada definisi workflow di development menjalankan pengujian pada klon runner dan meminta build ulang main yang sudah tayang. Tidak ada artikel uji yang di-push.

Worker memakai [izin Actions](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event) untuk dispatch dan pembacaan run. GitHub menerbitkan identitas [OIDC](https://docs.github.com/en/actions/reference/security/oidc) singkat untuk satu tiket. Worker memeriksa tanda tangan, waktu, repositori, branch, nama workflow, event dan ID run. Kunci publik verifikasi ECDSA sudah dipasang di workflow dan cms/actions/verification.mjs. Kunci privat tetap di Worker. Saat rotasi perbarui dua salinan publik melalui rilis teknis yang diuji.

Push oleh [GITHUB_TOKEN](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) tidak memicu build berbasis branch secara otomatis. Workflow memakai contents write untuk push atomik, pages write untuk [meminta build resmi](https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build), actions read untuk memeriksa run dan id-token write untuk OIDC. Keberhasilan memerlukan build baru dengan SHA main yang sama dan kecocokan berkas yang dilayani situs. Tidak perlu OXYGEN_PUSH_TOKEN, variabel OXYGEN_PUBLIC_JWK atau ACTIONS_PICKUP_KEY untuk publikasi. Adapter review lama tetap dinonaktifkan.

## Rotasi dan penanganan kegagalan

Sebelum kedaluwarsa, nonaktifkan ACTIONS_PUBLISH, tunggu antrean selesai, buat token baru dengan batas yang sama, ganti secret di Worker, aktifkan kembali, uji dengan perubahan berizin lalu cabut token lama. Jika bocor, cabut segera. Bila Git sudah menerima perubahan tetapi Pages gagal, periksa run lalu coba ulang revisi yang sama. Jangan membuka siklus baru sebelum status rilis diketahui. Setelah perubahan kode generator di development, kemas ulang Worker dari snapshot Git bersih.

## Pemulihan

Sebelum migrasi, pastikan titik pemulihan D1 tersedia dalam paket gratis. Simpan ekspor privat hanya di penyimpanan terenkripsi di luar repositori. Git menyimpan versi tayang. Untuk artikel, buka siklus baru, pilih riwayat, pulihkan dan simpan sebagai revisi baru, tinjau lalu publikasikan kembali. Perubahan katalog dapat dikoreksi dengan revisi baru berdasarkan data versi Git sebelumnya. Untuk gangguan teknis matikan dispatch, pilih versi Worker sebelumnya di Deployments, dan buat commit koreksi melalui development. Pertahankan tabel, riwayat, artikel dan URL lama. Jangan reset atau force push.

Gunakan [runner standar repositori publik](https://docs.github.com/en/billing/concepts/product-billing/github-actions) dan [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/). Jika batas tercapai, hentikan pengiriman hingga kuota tersedia lagi. Jangan menambah metode pembayaran.
