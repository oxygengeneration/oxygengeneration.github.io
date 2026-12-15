# Kontrak event Analytics OxyGen

Satu modul, satu tujuan GA4, hanya setelah izin. Semua parameter berikut berasal dari daftar tetap atau metadata artikel yang lolos validasi generator. Tidak ada ID pengguna, teks tombol, isi formulir, istilah pencarian, isi percakapan, nama berkas unduhan atau tautan lengkap yang diklik.

| Event | Pemicu | Parameter khusus |
|---|---|---|
| page_view | Sekali saat tag siap pada dokumen yang diizinkan | Tidak ada |
| article_view | Halaman detail artikel dengan slug dan canonical yang cocok | article_slug |
| program_view | Daftar program atau detail program yang dikenal | content_id berupa overview, academy, reaction atau lab |
| service_view | Daftar layanan atau detail layanan yang dikenal | content_id berupa overview, consulting, research, training, campaign, community atau reporting |
| consultation_click | Klik tautan internal Hub menuju contact | Tidak ada |
| partnership_click | Klik tautan internal Hub menuju partnership | Tidak ada |
| publication_download | Klik dokumen lokal TXT atau PDF di resources/ | file_type berupa txt atau pdf |
| ai_chat_open | Panel Oxy AI berubah dari tertutup ke terbuka | Tidak ada |
| ai_message_sent | Permintaan chat valid diterima antarmuka, termasuk FAQ lokal | Tidak ada |
| gallery_open | Dialog galeri berhasil dibuka | Tidak ada |
| article_share | Web Share selesai atau penyalinan cadangan melalui tombol Bagikan berhasil | Tidak ada |
| theme_change | Pengunjung mengubah tema melalui tombol | theme berupa light atau dark |

Kunjungan artikel mengukur pembukaan halaman. Klik konsultasi atau kemitraan tidak membuktikan pengiriman email. Klik dokumen tidak membuktikan unduhan selesai. Pembatalan berbagi, pemuatan tema sistem, pengulangan tampilan riwayat chat dan penolakan pertanyaan kosong tidak memicu event tambahan. Event aktivitas dapat terjadi lagi jika pengunjung mengulangi tindakannya.

## Konteks yang diizinkan

- page_location dibuat ulang dari origin resmi dan jalur publik. Beranda selalu memakai /. Hub hanya dapat menyertakan section yang dikenal dan item dari daftar program atau layanan. Parameter q, topic, email, parameter kampanye dan fragmen dibuang. Tambahan slug program atau layanan memerlukan pembaruan daftar izin dan tes.
- page_title memakai label teknis tetap. page_referrer kosong, ignore_referrer aktif, dan dokumen tag memakai no-referrer. Analisis atribusi lalu lintas sengaja terbatas.
- send_to hanya berisi ID aliran web. Tidak ada event pencarian, submit formulir, klik keluar atau unduhan otomatis yang ditambahkan oleh kode OxyGen. Event teknis bawaan GA4 seperti session_start dapat muncul setelah persetujuan. Nonaktifkan Enhanced Measurement di properti sesuai [panduan](GOOGLE_ANALYTICS_GUIDE.md).
- Jika dibutuhkan, editor GA4 dapat mendaftarkan parameter khusus yang relevan sebagai dimensi cakupan event. Periksa kuota Standard. Jangan menggunakan kolom teks bebas.
