# Aktivasi publikasi OxyGen V2.7

Gunakan [Studio](https://oxygen-cms.oxygenreactiono2.workers.dev/) dan repositori publik [oxygengeneration.github.io](https://github.com/oxygengeneration/oxygengeneration.github.io). Biarkan publikasi mati selama konfigurasi. Jangan kirim kunci melalui chat, issue, log, tiket atau Git.

## Persiapan satu kali

1. Pastikan Settings → Pages menggunakan main dan /(root), Actions aktif, runner standar ubuntu-latest, repositori publik dan pengeluaran tambahan dinonaktifkan. Jangan menonaktifkan proteksi branch. Pastikan pemilik token diizinkan push fast-forward ke development dan main. Lindungi kedua branch dan batasi penulis tepercaya karena generator dijalankan dari development.
2. Pastikan .github/workflows/oxygen-publish.yml ada pada main dan development. Hanya workflow ini boleh ikut pohon Pages. Tabel tambahan berasal dari cms/actions/publication.sql yang idempoten. Jangan ulangi schema.sql di produksi.
3. Buka [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new). Pilih pemilik oxygengeneration, masa berlaku terbatas sesuai kebijakan akun, **Only select repositories**, lalu hanya **oxygengeneration.github.io**. Buat dua token terpisah. Biarkan izin lain kosong selain Metadata baca bawaan. Bila organisasi meminta persetujuan, tunggu sampai aktif.
4. Token pertama memerlukan [Actions read and write](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event) untuk dispatch dan baca status. Di Cloudflare → Workers & Pages → oxygen-cms → Settings → Variables and Secrets, simpan sebagai Secret ACTIONS_DISPATCH_TOKEN.
5. Token kedua hanya Contents read and write. Di repositori GitHub → Settings → Secrets and variables → Actions → Secrets → New repository secret, simpan sebagai OXYGEN_PUSH_TOKEN. Jangan beri izin Workflows, Administration atau akses repositori lain.
6. Buat rahasia acak 64 karakter heksadesimal dengan generator kriptografis pengelola sandi. Simpan nilai identik sebagai Secret ACTIONS_PICKUP_KEY di Worker dan di Actions. Di Actions → Variables tambahkan OXYGEN_PUBLIC_JWK berupa JSON public.jwk pasangan SIGNING_KEY yang sudah ada. Pada mesin pengelola cari di %USERPROFILE%\.oxygen-studio\signing. Pastikan hanya kunci publik P-256 tanpa atribut d. Jangan salin private.jwk. OAuth dan SIGNING_KEY tetap di Worker.
7. Di Worker pastikan ACTIONS_REVIEW tidak aktif. Terakhir set variabel teks ACTIONS_PUBLISH menjadi enabled lalu deploy konfigurasi. Masuk ulang sebagai Super Admin. Tombol Publikasikan muncul pada tahap Siap rilis. Uji daring hanya dengan konten yang memang disetujui untuk terbit. Jangan gunakan artikel simulasi.
8. Pantau riwayat di Studio. Jika sesi kedaluwarsa, masuk ulang dan buka revisi. Jika gagal, periksa Actions dan build Pages sebelum mencoba ulang. Paket hanya berlaku 15 menit. Bila Git sudah diperbarui, ulangi revisi yang sama untuk memeriksa Pages. Jika sumber teknis berubah, pengelola perlu mengemas ulang Worker dari development terbaru.

## Pemeliharaan

Catat tanggal kedaluwarsa di pengingat privat. Sebelum jatuh tempo, hentikan dispatch dengan ACTIONS_PUBLISH disabled, tunggu antrean selesai, buat token pengganti dengan batas yang sama, ganti secret di layanan terkait, aktifkan lagi, verifikasi, lalu cabut token lama. Jika bocor, cabut segera. Rotasi kunci pickup di kedua sisi bersamaan. [Panduan token GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

Push oleh [GITHUB_TOKEN tidak memicu build Pages berbasis branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). [Workflow Pages resmi](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) dapat menggantikan token push dengan contents write dan job terpisah pages write serta id-token write. Itu memerlukan perubahan sumber Pages dan pengelolaan artefak. Rilis ini mempertahankan sumber branch dan tidak mengunggah artefak.

## Pemulihan

Sebelum migrasi, pastikan titik pemulihan D1 tersedia dalam paket gratis. Simpan ekspor privat hanya di penyimpanan terenkripsi di luar repositori. Git menyimpan versi tayang. Untuk artikel, buka siklus baru, pilih riwayat, pulihkan dan simpan sebagai revisi baru, tinjau lalu publikasikan kembali. Perubahan katalog dapat dikoreksi dengan revisi baru berdasarkan data versi Git sebelumnya. Untuk gangguan teknis matikan dispatch, pilih versi Worker sebelumnya di Deployments, dan buat commit koreksi melalui development. Pertahankan tabel, riwayat, artikel dan URL lama. Jangan reset atau force push.

Gunakan [runner standar repositori publik](https://docs.github.com/en/billing/concepts/product-billing/github-actions) dan [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/). Jika batas tercapai, hentikan pengiriman hingga kuota tersedia lagi. Jangan menambah metode pembayaran.
