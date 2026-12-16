# OxyGen V2.5 · Laporan rilis 16 Desember 2026

[Situs resmi](https://oxygengeneration.github.io/) · [Commit e2d4ab3](https://github.com/oxygengeneration/oxygengeneration.github.io/commit/e2d4ab346be530ad56b3ceaf687605f74438a125) · [GitHub Actions berhasil](https://github.com/oxygengeneration/oxygengeneration.github.io/actions/runs/49693961225)

Rilis mempertahankan desain dan konten d90b7a2. Perbaikan akhir memisahkan 88 berkas publik dari 93 berkas pengembangan yang sebelumnya ikut tersaji di Pages. Sumber pengembangan bd4cf5b mencakup daftar berkas, pemeriksa tautan dan perluasan uji dua tema. Studio berjalan di komputer editor. Kode yang telah masuk riwayat Git atau branch publik tetap dapat dibaca.

## Fitur yang dapat dicoba

- [Beranda dan artikel terbaru](https://oxygengeneration.github.io/), [arsip lima artikel](https://oxygengeneration.github.io/insights.html) dan [contoh artikel](https://oxygengeneration.github.io/insights/alat-pirolisis.html).
- [Program](https://oxygengeneration.github.io/hub.html?section=programs), [keahlian](https://oxygengeneration.github.io/hub.html?section=expertise), [layanan](https://oxygengeneration.github.io/hub.html?section=services) dan [pencarian](https://oxygengeneration.github.io/hub.html?section=search).
- [Publikasi dan filter riset](https://oxygengeneration.github.io/hub.html?section=publications) menunggu dokumen riset berizin. PDF simulasi tidak masuk rilis.
- [Oxy AI](https://oxygengeneration.github.io/ai-assistant.html) mencari jawaban lokal. Formulir konsultasi dan kemitraan membuka draf di aplikasi email pengguna. Pengguna mengirim sendiri pesannya.

## Studio dan Media Library

Di branch development jalankan perintah berikut dari root bila server belum aktif.

```powershell
& 'C:\Program Files\Adobe\Adobe Photoshop 2026\node.exe' tools/studio.mjs
```

Buka [Studio lokal](http://127.0.0.1:5515/), pilih **Artikel Baru** atau **Sunting**, pilih foto melalui Media, lengkapi sumber dan periksa pratinjau. Simpan draf secara privat. Ekspor untuk ditinjau sebelum penerbitan. Jalankan `node tools/preview-insights.mjs` di terminal lain untuk [pratinjau](http://127.0.0.1:5514/index.html) jika Node tersedia di PATH. Lihat [panduan Studio](EDITORIAL_STUDIO_GUIDE.md) dan [prosedur rilis](DEPLOYMENT_GUIDE.md).

## Bukti visual

Tangkapan lokal V2.5 yang sudah tersedia digunakan kembali karena berkas tampilan publik tidak berubah.

| Layar | Terang | Gelap |
|---|---|---|
| Beranda desktop | [1440 px](docs/v2.5-home-1440-light.png) | [1440 px](docs/v2.5-home-1440-dark.png) |
| Beranda ponsel | [390 px](docs/v2.5-home-390-light.png) | [390 px](docs/v2.5-home-390-dark.png) |
| Studio desktop | [1440 px](docs/v2.5-studio-1440-light.png) | [1440 px](docs/v2.5-studio-1440-dark.png) |
| Studio ponsel | [390 px](docs/v2.5-studio-390-light.png) | [390 px](docs/v2.5-studio-390-dark.png) |

## Hasil dan batas pengujian

- Generator, Studio, revisi, validasi, sanitasi, ekspor, tautan artikel dan simulasi GA4 lulus. Chrome normal dan reduced-motion melaporkan nol kegagalan. Lihat [TESTING.md](TESTING.md).
- Chrome produksi membuka Oxy AI, memuat tiga kartu terbaru, filter publikasi, hasil pencarian dan artikel. Empat halaman tersebut lulus pemeriksaan lebar dua tema pada 360, 390, 768, 1024, 1366, 1440 dan 1920 px tanpa pengecualian JavaScript yang terdeteksi.
- 110 URL merespons 200 dengan isi sesuai main, termasuk 32 URL [sitemap](https://oxygengeneration.github.io/sitemap.xml), gambar, font, RSS, robots dan verifikasi Google. Delapan jalur uji menghasilkan 404 sesuai harapan, termasuk tiga berkas Studio. Dua pasangan duplikat foto dan checklist dipertahankan untuk URL lama.
- Pemindaian pola kredensial umum tidak menemukan kecocokan. Tidak ada dependensi baru. Pemeriksaan otomatis mencakup fokus, kontrol, pengurangan gerak, ukuran dan pemuatan gambar. Belum ada pengujian pembaca layar, skor Lighthouse, verifikasi semua tautan eksternal atau pengiriman email nyata.
- [GA4 Standard](GOOGLE_ANALYTICS_GUIDE.md) menggunakan persetujuan dasar. Simulasi 12 halaman dan 11 event lulus tanpa hit produksi. [Berkas Search Console](https://oxygengeneration.github.io/googlededab6a1f876714f.html) tersedia. Pemilik perlu memeriksa Realtime, Enhanced Measurement, kepemilikan dan indeks di [Search Console](GOOGLE_SEARCH_CONSOLE_GUIDE.md).
- [CMS daring](CMS_SETUP_GUIDE.md) menunggu autentikasi dan tinjauan akses. [Worker](AI_SETUP_GUIDE.md) menunggu konfigurasi dan persetujuan. Tidak ada aktivasi layanan berbayar atau billing. Biaya tambahan Rp0.

## Pemulihan dan V2.6

Tag lokal `backup-v2.5-d90b7a2` menyimpan kondisi sebelum pemisahan. Hindari menerbitkan seluruh tag karena akan menyajikan kembali sumber Studio. Setelah persetujuan, pulihkan hanya jalur publik terdampak di development dengan `git restore --source=backup-v2.5-d90b7a2 -- <jalur>` setelah mengamankan perubahan lokal. Uji, commit dan terbitkan kembali melalui daftar publik. Bila daftar tidak lengkap, tambahkan jalur yang telah ditinjau. Verifikasi Actions, isi URL dan 404 kembali tanpa force push.

Prioritas V2.6 adalah otomatisasi pemeriksaan daftar publik, uji pembaca layar dan pengukuran performa perangkat ponsel, lalu kurasi dokumen riset berizin.
