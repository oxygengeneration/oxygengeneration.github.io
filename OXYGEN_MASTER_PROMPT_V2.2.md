# OxyGen V2.2 — Master Development Brief

Bertindak sebagai Senior Web Developer, Software Architect, UI/UX Designer, SEO Specialist, dan QA Engineer. Lakukan implementasi nyata pada proyek, bukan sekadar memberi saran. Gunakan bahasa Indonesia untuk laporan dan komunikasi.

## 1. Konteks dan sasaran
- OxyGen — Oxygen Generation Movement.
- Website publik: https://oxygengeneration.github.io/
- Repository: https://github.com/oxygengeneration/oxygengeneration.github.io
- Referensi utama: https://prospect.institute/
- Workspace proyek berada di root repositori `oxygengeneration.github.io`.
- Teknologi saat ini: HTML, CSS, JavaScript, JSON; hosting GitHub Pages.
- Branch publik: `main`; branch pekerjaan: `development`.
- Program: OxyGen Academy, Oxygen Reaction, OxyGen Lab.
- Sasaran: website organisasi lingkungan, edukasi, aksi, riset, inovasi, dan konsultasi yang profesional, modern, responsif, mudah dipelihara, serta terinspirasi struktur informasi Prospect Institute tanpa menyalin merek, kode, konten, atau asetnya.

## 2. Pengamanan pekerjaan dan audit awal
1. Baca AGENTS.md serta PROJECT_CONTEXT.md, AUDIT_WEBSITE.md, ROADMAP.md, DESIGN_GUIDELINES.md, CHANGELOG.md, TESTING.md, dan laporan versi sebelumnya yang tersedia.
2. Periksa `git status`, branch aktif, diff, dan file untracked. Pertahankan seluruh perubahan V2.1 yang belum di-commit; jangan menimpa atau membatalkannya. Audit pekerjaan yang telah selesai dan lanjutkan dari kondisi nyata.
3. Pastikan bekerja pada `development`. Jika branch lain aktif dan ada perubahan yang belum disimpan, jangan melakukan perpindahan yang berisiko; laporkan hambatan. Jika development belum tersedia dan working tree bersih, buat dari main.
4. Buat daftar pekerjaan dengan status dan kriteria penerimaan dalam ROADMAP.md; kerjakan secara berurutan, perbarui status setelah setiap fase. Bila sesi berhenti, gunakan catatan tersebut untuk melanjutkan tanpa mengulang pekerjaan.
5. Jangan mengubah main, commit, push, merge, atau deployment sebelum persetujuan pengguna.

## 3. Pembersihan duplikat dan struktur
Pengguna mengizinkan penghapusan hanya sembilan salinan root berikut setelah verifikasi:

| Salinan root | File yang dipertahankan |
|---|---|
| foto-1.webp | assets/foto-1.webp |
| kegiatan-1.jpg hingga kegiatan-6.jpg | assets/kegiatan-1.jpg hingga assets/kegiatan-6.jpg |
| content.json | data/content.json |
| checklist-aksi.txt | resources/checklist-aksi.txt |

Bandingkan hash dan isi; periksa seluruh referensi aktif HTML/CSS/JS/JSON serta potensi penggunaan URL publik lama. Jika tidak identik, masih diperlukan, atau kompatibilitas URL lama tidak dapat dipastikan, pertahankan dan laporkan alasannya. Hapus hanya yang memenuhi syarat. Uji ulang dan dokumentasikan ukuran yang dihemat. Pertahankan kedua logo dan foto dokumentasi asli. Jangan menghapus file lain tanpa izin.

Gunakan struktur berikut sebagai arah, bukan kewajiban membuat folder kosong: `assets/original`, `assets/stock`, `assets/hero`, `assets/programs`, `assets/services`, `assets/expertise`, `assets/projects`, `assets/insights`, `assets/publications`, `assets/icons`, `assets/logos`, `assets/placeholders`, `data`, `resources`, `tests`, `docs`. Pertahankan `index.html` di root dan `.nojekyll`. Gunakan relative path dan komponen yang dapat digunakan kembali. Jangan memindahkan aset lama tanpa memperbarui referensi dan menguji kompatibilitas. Hindari framework/dependensi besar; perubahan harus tetap kompatibel dengan hosting statis.

## 4. Keandalan versi V2.1
Verifikasi dan pertahankan perbaikan sebelumnya; selesaikan jika belum dikerjakan:
- Kontak konsultasi/relawan tetap tersedia ketika katalog gagal dimuat.
- Validasi struktur katalog, array kosong, data invalid, fetch gagal; tampilkan loading/error/empty state yang sesuai.
- Konten beranda tetap terlihat ketika skrip animasi gagal (progressive enhancement).
- Dropdown dan navigasi keyboard; Escape mengembalikan fokus; kontrol pause/play galeri; reduced motion.
- Label tautan sesuai fungsi aktual (kontak melalui draf email, publikasi yang benar-benar tersedia).
- Seluruh tautan, aset, anchor dan unduhan valid. Jangan mengklaim email dikirim atau data tersimpan bila hanya membuka mailto.

## 5. Stok foto internet
Pengguna mengizinkan foto stok sebagai ilustrasi sementara yang mudah diganti. Cari pada Unsplash, Pexels, Pixabay, Wikimedia Commons, atau sumber lain yang lisensinya sesuai untuk publikasi website. Verifikasi lisensi per aset sebelum mengunduh; patuhi atribusi dan ketentuan penggunaan. Jangan mengambil aset Prospect Institute tanpa izin. Jangan gunakan gambar ber-watermark atau menghapus watermark. Bila lisensi atau akses tidak jelas, gunakan placeholder lokal.

Tema foto: hutan tropis, mangrove, konservasi, keanekaragaman hayati, sampah, ekonomi sirkular, edukasi/workshop, laboratorium kimia, analisis kualitas air, penelitian lingkungan, energi terbarukan, pemberdayaan masyarakat, konsultasi, sustainability/ESG.

Simpan foto yang diizinkan sebagai aset lokal, hindari hotlink. Optimalkan ke WebP/AVIF bila alat yang tersedia mendukungnya. Pedoman ukuran: hero 1920×1080 (target <500 KB), kartu 1200×800 (target <200 KB), artikel 1200×675; sesuaikan kualitas dan crop. Gunakan alt text, dimensi eksplisit dan lazy loading untuk gambar di luar viewport awal; jangan lazy-load hero utama. Jangan menampilkan stok foto sebagai dokumentasi kegiatan/klien/tim/capaian asli. Beri label ilustrasi bila diperlukan. Pertahankan foto asli untuk portofolio.

Gunakan nama deskriptif, misalnya `assets/hero/hero-main.webp`, `assets/programs/academy-main.webp`, `reaction-main.webp`, `lab-main.webp`. Buat `data/images.json` atau mekanisme pemetaan gambar terpusat bila bermanfaat; hindari membuat konten esensial bergantung penuh pada JS. Buat IMAGE_CREDITS.md berisi file lokal, fotografer, URL sumber asli, lisensi dan atribusi, tanggal akses/unduh, lokasi penggunaan. Buat IMAGE_GUIDE.md berisi ukuran, rasio, dan cara mengganti foto.

## 6. Benchmark Prospect Institute
Tinjau halaman publik yang dapat diakses: arsitektur informasi, header/mega menu, hero, tipografi, warna, whitespace, grid, layanan/detail, keahlian, profil/tim, portofolio, insights, publikasi, agenda, assessment, CTA, footer, navigasi responsif. Catat fitur yang benar-benar terverifikasi, mana yang belum terverifikasi, kondisi OxyGen, peluang adaptasi, prioritas, dan batas GitHub Pages dalam FEATURE_COMPARISON.md. Jangan menyalin identitas atau mengklaim mengetahui backend referensi. Jika akses web gagal, catat dan lanjutkan desain berdasarkan konteks yang tersedia.

## 7. Design system dan redesign nyata
Arah: professional environmental institute, modern corporate/editorial, clean minimal, premium typography, fotografi besar, whitespace proporsional, kontras terbaca, animasi elegan, tidak berlebihan. Pertahankan identitas visual dan warna logo OxyGen. Hindari terlalu banyak kartu, gradient, atau animasi.

Buat design tokens/CSS variables untuk palet, tipografi, spacing, grid, button, card, badge, form, navigasi, ikon, radius, shadow, hover/focus, dan breakpoint. Gunakan semantic HTML dan komponen konsisten antara homepage dan halaman internal.

### Homepage
- Header: logo, sticky navigation, mega menu yang dapat dioperasikan keyboard, pencarian, CTA kontak, mobile navigation, active state.
- Hero: foto berkualitas, headline jelas, deskripsi singkat, CTA eksplorasi program dan kontak, overlay jika dibutuhkan.
- Introduction: profil singkat, hubungan edukasi–aksi–riset.
- Expertise: bidang keahlian dan tautan detail.
- Programs: Academy, Reaction, Lab dengan visual, tujuan, aktivitas, CTA.
- Services: layanan unggulan dari katalog yang tersedia, detail dan kontak.
- Projects: portofolio dengan foto asli, kategori bila sesuai, tanpa metadata rekaan.
- Impact: indikator/metode pengukuran; jangan mengarang angka.
- Insights: artikel, publikasi, berita; empty state bila kosong.
- Action Finder: assessment mudah digunakan, rekomendasi relevan, unduhan hasil.
- CTA: kolaborasi, konsultasi, relawan sesuai mekanisme nyata.
- Footer: logo, deskripsi, quick links, program, layanan, kontak dan sosial yang terverifikasi, hak cipta, privasi/kebijakan yang sesuai praktik aktual.

### Halaman internal
Buat atau sempurnakan rute Home, About Us, Vision & Mission, Our Team, Expertise, Services, Service Details, tiga Programs, Projects, Project Details, Insights, Articles, Publications, Events, Careers & Volunteers, Impact Center, Action Finder, Contact, Partnership, Search Results, Privacy Policy, dan custom 404. Gunakan `hub.html` bila efisien atau halaman statis terpisah bila dibutuhkan, dengan tautan lama tetap berfungsi. Jangan membuat halaman mati; gunakan empty state yang jujur untuk konten yang belum tersedia. Jangan mengarang profil tim, angka, tanggal, lokasi, mitra, testimoni, aktivitas, atau hasil.

## 8. Fitur dan batas hosting
Implementasikan yang relevan dan bisa berfungsi secara statis: mega menu, navigasi mobile, global search, filter kategori, katalog dinamis, halaman detail, breadcrumb, related content, galeri/lightbox, pause/play, back-to-top, Action Finder, unduhan, loading/empty/error states, progressive enhancement, keyboard navigation, reduced motion, pengaturan konten terpusat. Pertahankan fungsi versi lama.

Dashboard admin, login, database, penyimpanan formulir, newsletter, registrasi dan email otomatis membutuhkan layanan/backend tambahan. Buat rancangan dan rekomendasi terpisah; jangan memalsukan backend atau mengklaim fitur tersimpan jika tidak benar. Tidak boleh mengaktifkan layanan berbayar tanpa persetujuan.

## 9. SEO, performa, keamanan, aksesibilitas
Optimalkan title, description, canonical sesuai rute publik, Open Graph, favicon, heading hierarchy, semantic HTML, sitemap.xml (hanya URL valid dan layak diindeks), robots.txt, structured data berbasis fakta, alt text, ukuran gambar/font, CSS/JS, responsive images, dan layout shift. Jangan membuat ID Analytics fiktif. Dokumentasikan Search Console/Analytics untuk konfigurasi selanjutnya.

Periksa validasi data, DOM XSS, penggunaan innerHTML, sanitasi, URL yang aman, tautan eksternal, data pribadi, kontras, accessible labels, keyboard, fokus, screen reader dan reduced motion. Jangan menulis kredensial, token, password atau data pribadi ke repositori. Ingat GitHub repository publik dan file yang dihosting dapat diakses publik; jangan memasukkan catatan rahasia dalam dokumentasi.

## 10. QA dan kriteria penerimaan
Jalankan pengujian yang tersedia; perbaiki temuan regresi. Uji viewport 360, 390, 768, 1024, 1366, 1440, 1920 px bila browser automation tersedia. Periksa HTML, JS, JSON, ID/slug unik, tautan, gambar, unduhan, seluruh rute, menu, pencarian/filter, detail, Action Finder, kontak, keyboard, kegagalan katalog, kegagalan animasi/JS, console error dan kompatibilitas GitHub Pages. Pastikan tidak ada overflow horizontal yang tidak disengaja dan konten dapat digunakan pada mobile. Ambil screenshot desktop/mobile jika memungkinkan. Jika alat browser tidak tersedia, laporkan batasnya dan tuliskan langkah uji manual; jangan menandai tes yang tidak dijalankan sebagai lulus. Jangan menginstal dependensi tambahan tanpa izin.

## 11. Dokumentasi dan laporan
Buat atau perbarui AGENTS.md (aturan permanen ringkas, rujuk brief ini), PROJECT_CONTEXT.md, README.md, AUDIT_WEBSITE.md, FEATURE_COMPARISON.md, ROADMAP.md, DESIGN_GUIDELINES.md, CHANGELOG.md, TESTING.md, IMAGE_CREDITS.md, IMAGE_GUIDE.md, SEO_GUIDE.md, DEPLOYMENT_GUIDE.md, LAPORAN_PENGEMBANGAN_V2.2.md. Gunakan dokumentasi yang telah ada; jangan duplikasi laporan tanpa alasan. Jelaskan cara mengganti logo, warna, hero, foto program/layanan, portofolio, artikel, kontak, katalog, serta menjalankan Live Server. Jangan mengklaim deployment sudah dilakukan.

## 12. Otorisasi
Diizinkan: membaca proyek, mengakses sumber publik, mengunduh stok berlisensi, mengedit HTML/CSS/JS/JSON, membuat file/folder proyek, menghapus hanya sembilan duplikat yang memenuhi syarat, redesign, tes lokal, dokumentasi, Git baca-saja, membuat/memilih development secara aman.

Wajib meminta izin: penghapusan lain, instalasi aplikasi/dependensi, perubahan keamanan Windows, akses file di luar proyek, Git commit/push/merge, deployment, layanan berbayar. Jangan gunakan `git push --force`, `git reset --hard`, penghapusan massal, atau Full Access. Pertahankan sandbox. Aturan ini tetap berlaku bila mode Approve for me dipakai; jangan menganggapnya sebagai izin menyeluruh.

## 13. Output dan cara melanjutkan
Kerjakan fase demi fase. Catat progres dan hambatan dalam ROADMAP.md, serta hasil aktual dalam TESTING.md/CHANGELOG.md. Jika terhambat, lanjutkan pekerjaan independen. Jangan mengulang fase selesai tanpa alasan. Sebelum berhenti, tampilkan branch aktif, ringkasan pekerjaan, struktur akhir, file baru/ubah/hapus, duplikat dipertahankan, fitur, lisensi foto, perbandingan sebelum/sesudah dan referensi, hasil tes yang benar-benar dijalankan, screenshot jika ada, masalah terbuka, ringkasan git status/diff, cara preview, dan langkah berikutnya. Simpan laporan final di LAPORAN_PENGEMBANGAN_V2.2.md. Tunggu persetujuan pengguna sebelum commit/push/merge/deployment.
