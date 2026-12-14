# Audit awal website OxyGen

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
