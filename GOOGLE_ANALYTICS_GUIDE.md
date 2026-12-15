# Google Analytics 4 Standard di OxyGen

## Status dan biaya

Integrasi untuk [OxyGen](https://oxygengeneration.github.io/) menggunakan Measurement ID `G-R4G7B06SKD`. ID ini adalah pengenal pengukuran publik. Tidak ada API secret. Anggaran Rp0. Gunakan hanya GA4 Standard. Jangan mengaktifkan 360, Ads, ekspor BigQuery berbayar, langganan, API berbayar, penagihan atau kartu kredit. Rilis hanya mencakup situs statis dan komponen analitik, tanpa perubahan akun.

## Cara kerja

- Modul `analytics.js` dipanggil sekali dengan defer pada halaman publik. Generator `tools/layouts.mjs` menyertakannya hanya pada arsip dan artikel terbit. Halaman baru memerlukan rute yang diizinkan modul, referensi skrip dan pengujian. Jangan menyisipkan tag lain lewat HTML atau alat hosting.
- Hanya origin HTTPS resmi dan halaman tingkat atas yang diizinkan. URL tak dikenal, localhost, server pratinjau, admin, draf dan Studio tidak memuat tag. Halaman /404.html memakai label tetap. URL salah yang disajikan melalui fallback GitHub Pages tidak dilacak agar jalur arbitrer tidak terkirim.
- Sebelum izin, hanya kode lokal dan pilihan cookie yang digunakan. [Basic Consent Mode](https://developers.google.com/tag-platform/security/guides/consent) memblokir pemuatan Google Tag. Menutup banner belum memberikan persetujuan. Terima dan Tolak disimpan sebagai yes atau no pada `oxygen-analytics-v1` di localStorage. Jika penyimpanan diblokir, pilihan hanya berlaku pada halaman tersebut.
- Sesudah Terima, halaman memuat dokumen kosong `analytics-frame.html` tanpa referrer untuk menjalankan gtag.js langsung. Tidak ada container Google Tag Manager. Domain googletagmanager.com melayani pustaka Google Tag. Frame tersembunyi tidak menyertakan menu, formulir, pencarian, chat atau riwayat navigasi dokumen utama. Kebijakan sumber daya frame membatasi tujuan jaringan. Pemisahan DOM pada origin yang sama tidak setara dengan isolasi keamanan lintas origin.
- Default consent menolak semua empat jenis penyimpanan dan penggunaan data. Pembaruan hanya mengizinkan analytics_storage. ad_storage, ad_user_data dan ad_personalization tetap denied. [Konfigurasi tag](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) mematikan Google signals dan sinyal personalisasi iklan. Redaksi data iklan diaktifkan.
- `send_page_view: false` pada setiap konfigurasi. Modul mengirim satu page_view setelah pustaka siap, tidak saat terjadi filter, pencarian, pergantian tema atau persetujuan ulang di dokumen yang sama. Tidak ada antrean aktivitas sebelum persetujuan. Lihat [kontrak event](ANALYTICS_EVENTS.md).
- Melalui Pengaturan cookie di footer, pilih Tolak untuk mencabut izin. Modul memasang [flag penonaktifan](https://developers.google.com/tag-platform/security/guides/privacy), membuang antrean, menghapus frame dan menghapus cookie host dan domain _ga serta _ga_R4G7B06SKD pada path /. Perubahan localStorage berlaku juga pada tab aktif lain di origin yang sama. Data yang sudah dikirim tidak terhapus. Menonaktifkan atau memblokir tag tidak memblokir fitur situs.

## Pemeriksaan pemilik sebelum rilis

Status aktual properti dan Enhanced Measurement belum dapat dilihat dari repositori. Gunakan akun berwenang untuk melakukan pemeriksaan berikut.

1. Di [Google Analytics](https://analytics.google.com/), periksa properti Standard, domain dan ID aliran web yang tepat. Buka Admin → Data streams → aliran web OxyGen.
2. Nonaktifkan [Enhanced Measurement](https://support.google.com/analytics/answer/9216061) untuk aliran ini dan simpan. Periksa khususnya Site search, Form interactions, Outbound clicks, File downloads, Video engagement, Scrolls serta Page changes based on browser history events. [Panduan page_view](https://developers.google.com/analytics/devguides/collection/ga4/views) menjelaskan bahwa perubahan riwayat bisa memicu event di luar pengaturan config.
3. Pastikan Google signals, pengumpulan data yang diberikan pengguna, personalisasi iklan, pengaitan Ads, tujuan tag tambahan dan pelacakan lintas domain tidak aktif. Jangan aktifkan pengumpulan User-ID. Periksa aturan pembuatan atau pengubahan event agar tidak menduplikasi daftar lokal. Aktifkan redaksi email dan parameter sensitif bila tersedia sebagai pengaman tambahan. Gunakan retensi minimal sesuai kebutuhan organisasi.
4. Tinjau kebijakan privasi, dokumentasikan hasil pemeriksaan tanpa data akun atau tangkapan layar privat. Perubahan sebelumnya di development termasuk V2.5 tetap memerlukan persetujuan tersendiri. Jangan menerbitkan seluruh branch dengan mengasumsikan persetujuan Analytics mencakup V2.5.

## Verifikasi

Jalankan `node tests/analytics.mjs` dan rangkaian [TESTING](TESTING.md). Pengujian memakai simulasi tanpa data produksi. Setelah publikasi yang disetujui, gunakan profil browser bersih dan DevTools Network. Tanpa izin atau setelah penolakan tidak boleh ada gtag/js, g/collect atau cookie GA baru. Setelah izin, periksa satu pustaka per dokumen, satu page_view, tujuan pengukuran, URL dan referrer yang disanitasi serta event saat melakukan tindakan. Periksa Realtime dengan data uji nonpribadi. Setelah pencabutan lakukan tindakan lagi dan pastikan tidak ada permintaan baru. Periksa juga pemblokir konten, konsol dan CSP frame.

Metrik keterlibatan otomatis dari frame bisa berbeda dari aktivitas halaman utama. Jangan menafsirkan waktu keterlibatan atau scroll sebagai bukti artikel dibaca hingga selesai. Untuk menonaktifkan integrasi dalam rilis berikutnya, keluarkan pemuatan modul dari halaman dan templat, regenerasi, uji ulang dan minta persetujuan rilis terpisah.
