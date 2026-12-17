# OxyGen V2.6 · Persiapan Editorial Studio daring

## Acuan V2.7

Untuk konfigurasi aktif ikuti [panduan publikasi otomatis](AUTOMATIC_PUBLICATION_GUIDE.md) dan [laporan deployment](CMS_DEPLOYMENT_REPORT.md). Catatan persiapan versi sebelumnya di bawah bersifat historis.


## Pemeriksaan sebelum integrasi daring

Di salinan privat yang terisolasi, gunakan generator tepercaya tanpa kredensial penerbitan. Tinjau ekspor Studio dan hak publikasi setiap aset sebelum menempatkan sumber yang disetujui. Jalankan `node tools/build-insights.mjs` di salinan tersebut, tinjau selisih, lalu jalankan `node tools/build-insights.mjs --check`. Pemeriksaan terakhir membaca keluaran tanpa mengubahnya. Hentikan proses bila ada indeks tidak sinkron atau berkas kedaluwarsa. Uji penolakan tersedia di `tests/studio.mjs`. Pemeriksaan ini tidak memberikan akses tulis ke GitHub.

Status nonaktif. Gunakan [Studio lokal](EDITORIAL_STUDIO_GUIDE.md) sekarang. Tidak ada admin publik atau autentikasi daring.

## Pilihan arsitektur

[Backend GitHub Decap CMS](https://decapcms.org/docs/github-backend/) menyediakan alur penyuntingan berbasis Git. Otentikasi membutuhkan komponen server atau penyedia seperti layanan OAuth terkelola. Tinjau [klien OAuth eksternal](https://decapcms.org/docs/external-oauth-clients/). GitHub Pages hanya menyajikan berkas statis. Perubahan berbasis Git dan PR pada repositori publik bisa terlihat sebelum merge.

Untuk materi prapublikasi, pertahankan Studio lokal atau gunakan penyimpanan privat dengan backend organisasi, autentikasi OIDC dan GitHub App terbatas untuk mengekspor versi final. Decap perlu uji kompatibilitas pembacaan dan penulisan blok JSON di antara dua baris --- serta Markdown tanpa mengubah format. Jangan aktifkan jika konversi menghilangkan metadata atau mengirim draf ke repositori publik.

## Keputusan dan pengujian pemilik

1. Tentukan pengelola, peninjau, penerbit dan pemulihan akun. Periksa MFA, izin sebenarnya pada repositori, cakupan OAuth, batas API, penyimpanan, build, kuota callback, logging, retensi, pajak dan biaya penyedia. Minta persetujuan biaya dan pemasangan sebelum memulai.
2. Daftarkan aplikasi OAuth hanya setelah memilih backend. Salin callback HTTPS persis dari penyedia ke GitHub. Atur origin editor yang diizinkan secara eksplisit tanpa wildcard. Bila editor terpisah, izinkan hanya origin tersebut. Batasi redirect, verifikasi state dan sesi, simpan secret di server, aktifkan proteksi CSRF, cookie Secure/HttpOnly/SameSite serta kedaluwarsa sesi. Hindari PAT di browser dan login berbasis localStorage.
3. Batasi akses ke repositori oxygengeneration/oxygengeneration.github.io. Berikan hak minimum untuk perubahan konten dan pembuatan PR bila diperlukan. Lindungi main, wajibkan tinjauan dan tes. Uji penolakan pengguna tanpa izin serta pencabutan sesi.
4. Petakan koleksi ke articles/<slug>.md dan media ke assets/insights/. Gunakan [kontrak artikel](ARTICLE_PUBLISHING_GUIDE.md). Verifikasi status, confidential, tanggal, kategori, referensi, galeri, kredit, slug permanen dan badan Markdown. Simulasikan ekspor privat, generator, diff dan pemeriksaan kebocoran sebelum akses publik.
5. Hanya keluaran final yang disetujui dapat masuk development. Minta persetujuan rilis terpisah. Jika bermasalah, hentikan integrasi, cabut akses aplikasi dan sesi, pulihkan revisi privat serta ajukan commit koreksi yang ditinjau untuk mengembalikan keluaran terakhir yang valid. Jangan menulis ulang riwayat.
