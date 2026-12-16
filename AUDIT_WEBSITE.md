# Audit website OxyGen

## 16 Desember 2026 — Setelah migrasi

Situs [OxyGen](https://oxygengeneration.github.io/) diperiksa terhadap `main` pada commit `a96e3f5`. Perubahan lokal foto lanskap di `development` tidak termasuk dalam rilis ini.

### Temuan dan prioritas

1. **Tautan lama terputus.** Beranda, Tentang dan Insights pada host lama mengembalikan HTTP 404 tanpa pengalihan. Perbarui tautan masuk yang dikelola organisasi. Pengalihan memerlukan kendali atas host lama, yang belum dikonfirmasi.
2. **Pemuatan foto tidak konsisten.** Saat seluruh gambar beranda diminta sekaligus, delapan elemen dari 26 belum menampilkan gambar dalam batas tunggu 60 detik. Keempat berkas unik `academy-main.webp`, `gelas-ukur-640w.webp`, `kebun-berlabel-640w.webp` dan `kunjungan-lapangan-640w.webp` berhasil didekode Chrome saat diminta langsung. Beberapa unduhan HTTP juga memerlukan percobaan ulang. Penyebab keterlambatan belum dipastikan.
3. **Cakupan SEO.** Sitemap belum mencantumkan Oxy AI dan 11 detail katalog yang dapat diindeks (enam layanan, empat keahlian, satu publikasi). Oxy AI belum memiliki metadata Open Graph dan Privasi belum memiliki `og:image`. Canonical Hub bergantung pada JavaScript. Pertimbangkan kelengkapan metadata dan sitemap pada rilis berikutnya.
4. **Ketersediaan materi.** Belum ada artikel pada kategori Environmental Guides yang ditautkan menu. Agenda, Tim dan Karier belum memiliki entri katalog. Rute tersebut bisa dibuka.

### Bukti dan batas pemeriksaan

- 139 URL internal unik menghasilkan HTTP 200, termasuk 20 URL [sitemap](https://oxygengeneration.github.io/sitemap.xml), rute Hub, filter, aset dan sumber pendukung. Sebanyak 86 jalur berkas cocok dengan salinan rilis setelah normalisasi akhir baris. Jalur fiktif menghasilkan 404 sebagaimana mestinya. Tautan dan fragmen HTML yang diperiksa memiliki target.
- [Robots](https://oxygengeneration.github.io/robots.txt) mengarah ke sitemap baru. [RSS](https://oxygengeneration.github.io/feed.xml) berisi lima artikel. Canonical statis dan data terstruktur menggunakan domain baru. Status indeks Google belum diperiksa.
- Chrome langsung menampilkan tiga kartu beranda, lima tautan artikel di arsip, hasil pencarian Consulting dan perpindahan tema. Uji Node dan Chrome lokal pada salinan rilis lulus, termasuk navigasi, foto artikel, pencarian, tema, FAQ Oxy AI dan metadata. Terdapat 59 pemeriksaan per mode animasi. Pengujian tidak mencakup perangkat fisik atau pengiriman email.
- Referensi eksternal Schema.org dan skrip Turnstile dapat diakses. Tidak ditemukan tautan HTTP eksternal lain dalam navigasi HTML publik. Tautan dokumentasi internal proyek dan layanan penyedia AI di luar situs tidak termasuk dalam pengujian jaringan.
- `oxy-ai-config.js` yang tayang memiliki endpoint dan site key kosong. Provider di `worker/wrangler.toml` dinonaktifkan. Uji OPTIONS lokal pada `/api/chat` mengembalikan 204 dengan origin produksi yang tepat, serta 403 untuk host lama dan origin asing. Koneksi dan CORS Worker produksi belum dapat diuji.
- Pemindaian pola umum pada berkas dan riwayat Git lokal serta pemeriksaan konfigurasi publik tidak menemukan kredensial nyata. Pengujian ini tidak menjamin deteksi semua jenis rahasia. Tidak ada aktivasi layanan atau publikasi.

## Audit awal website OxyGen

Baseline audit adalah commit `0319256` pada `main`. Saat audit awal, working tree bersih dan pemeriksaan langsung ke GitHub menunjukkan `main` lokal dan `origin/main` menunjuk commit yang sama. Beranda publik, katalog Layanan, dan stylesheet Google Fonts merespons HTTP 200. Versi file yang disajikan belum dibandingkan byte demi byte dengan commit.

## Inventaris baseline

| Lokasi | Isi |
|---|---|
| Root | `index.html`, `hub.html`, `style.css`, `extra.css`, `script.js`, `home.js`, `hub.js`, `README.md`, `.nojekyll`, dua logo dan sembilan salinan lama |
| `assets/` | `foto-1.webp` dan enam JPG kegiatan |
| `data/` | Katalog `content.json` |
| `resources/` | Template `checklist-aksi.txt` |
| `.git/` | Metadata Git lokal |

Total baseline 29 file terlacak. HTML berisi profil organisasi dan rangka katalog. CSS inti mengatur tema, grid responsif, drawer, dropdown dan galeri. CSS ekstensi mengatur kartu, filter, formulir, dan hub. JavaScript menangani interaksi beranda dan render katalog. JSON berisi 6 layanan, 4 keahlian, 3 program, 6 portofolio dan 1 publikasi.

Pemeriksaan baseline mencakup anchor, referensi `href` dan `src`, target katalog `section/item`, aset JSON serta ID dan slug per kategori. Tidak ditemukan tautan internal gagal pada cakupan tersebut. Pengiriman email, tampilan visual, dan alur keyboard belum diuji saat audit awal.

## Temuan dan tindak lanjut

| Temuan baseline | Tindak lanjut pada branch pengembangan |
|---|---|
| Kontak relawan tampil setelah fetch sehingga hilang saat fetch gagal | Kontak dibangun sebelum pemuatan katalog |
| Konsultasi sudah melewati fetch, tetapi fallback JavaScript terbatas | Jalur email statis tersedia di hub dan beranda |
| JSON non-array dapat menghentikan render hub | Loader bersama memvalidasi struktur, nilai wajib, tipe opsional, dan keunikan slug per kategori |
| Pesan kosong dan gagal kurang spesifik | Pesan membedakan status HTTP, koneksi, parse, validasi, dan hasil kosong |
| Konten reveal tersembunyi ketika skrip utama gagal | Animasi reveal dilepas dan navigasi cadangan tersedia |
| Escape dropdown dapat meninggalkan fokus pada menu yang ditutup | Escape mengembalikan fokus; panah atas dan bawah membuka menu dan memilih item tepi |
| Galeri desktop tidak memiliki kontrol jeda | Tombol jeda/putar; mode statis yang dapat digeser pada layar kecil dan pengurangan gerakan |
| Label “Semua artikel” dan “Jadwalkan Konsultasi” melebihi fungsi yang tersedia | Label katalog dan email menjelaskan tujuannya |

## Duplikasi dan URL lama

Pemeriksaan ulang SHA-256 membuktikan sembilan pasangan identik, sekitar 1,02 MiB. HTML, CSS, dan JavaScript produksi merujuk ke versi utama. Pengecekan URL publik root mengembalikan HTTP 200 untuk kesembilan file. Transfer penuh `foto-1.webp` berhenti di batas waktu setelah header 200 diterima. Tidak tersedia analitik atau log rujukan yang dapat memastikan URL lama tidak digunakan.

| Salinan root yang dipertahankan | Versi utama |
|---|---|
| `foto-1.webp`, `kegiatan-1.jpg`–`kegiatan-6.jpg` | File bernama sama di `assets/` |
| `content.json` | `data/content.json` |
| `checklist-aksi.txt` | `resources/checklist-aksi.txt` |

Gunakan versi utama untuk semua referensi baru. Evaluasi pensiun URL lama setelah pemilik memperoleh data penggunaan atau menyetujui perubahan kompatibilitas. `Logo-o2.png` dan `logo-oxygen-full.png` dipertahankan.

## Kesiapan konten

Pencarian, filter, detail, galeri, checklist, Action Finder, dan draf email tersedia. Artikel, agenda, profil tim, lowongan, statistik terverifikasi, serta laporan dampak resmi belum tersedia dalam katalog. Enam portofolio masih membutuhkan tanggal, lokasi, mitra, peserta, serta hasil yang terverifikasi. Situs belum memiliki CMS, penyimpanan formulir, atau kalender konsultasi.

## Tindak lanjut V2.2

Hash sembilan pasangan cocok sebelum perubahan katalog. Semuanya tetap disimpan karena kompatibilitas URL lama belum dapat dipastikan dan penghematan dari penghapusan adalah 0 byte. Setelah V2.2 menambahkan metadata dan gambar program, `data/content.json` menjadi katalog baru. `content.json` di root tetap menyajikan salinan lama bagi pengguna URL lama dan tidak dipakai oleh situs V2.2.
