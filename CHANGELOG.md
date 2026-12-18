# Riwayat perubahan OxyGen

## 18 Desember 2026 · Publikasikan perubahan

Saat Super Admin menyunting berita atau esai foto yang sudah siap rilis, tombol Publikasikan perubahan membuka siklus baru setelah konfirmasi dan pemeriksaan riwayat. Uji Chrome lokal lulus untuk publikasi yang masih berjalan dan pengiriman ulang judul setelah tayang. Riwayat dan dispatch disimulasikan. Belum ada deployment atau verifikasi Pages untuk perubahan ini.

## 18 Desember 2026 · Penarikan dari tinjauan

Super Admin dapat menarik berita atau esai foto dari tinjauan dan melanjutkan publikasi dengan konfirmasi. Jika penyimpanan gagal setelah penarikan, artikel tetap berstatus draf. Uji CMS dengan SQLite dalam memori, klon sementara dan Chrome lulus, termasuk pembatalan dan klik ganda. Dispatch disimulasikan. Belum diuji di produksi atau dengan Miniflare untuk perubahan ini.

## 18 Desember 2026 · Publikasi langsung Super Admin

Uji produksi 50294984278 dan workflow_dispatch 50295176534 lulus tanpa mengirim isi artikel. Uji awal koneksi mendeteksi opsi redirect yang tidak didukung workerd. Pengambilan JWKS kini memakai mode manual dengan penolakan respons non-2xx dan uji regresi Miniflare. Satu konfirmasi untuk validasi, simpan draf, persiapan rilis dan dispatch berita atau esai foto. Mode tunggal memerlukan persetujuan eksplisit. Uji Chrome menangani klik ganda. Pengujian koneksi OIDC memakai job verify tanpa konten. Perubahan artikel produksi dan sesi pemilik sebenarnya tidak disimulasikan di produksi.

## V2.7 · Verifikasi deployment produksi

Pengambilan paket memakai OIDC khusus tiket. GITHUB_TOKEN meminta build Pages baru dan memeriksa SHA sebelum verifikasi isi. Uji Actions 50074064932 dan deployment 50074360268 lulus. Dua belas berkas publik cocok dengan Git. Login pemilik serta publikasi konten daring masih menunggu token. Lihat [laporan](CMS_DEPLOYMENT_REPORT.md).

## V2.7 · Integrasi CMS

Menambahkan alur publikasi bertanda tangan, migrasi antrean, riwayat, mode tim dan tunggal, kontrol editor, autosave, metadata jurnal serta penyuntingan katalog. Pengujian menggunakan D1 sementara, OAuth dan Actions simulasi. Publikasi nyata, kuota dan rotasi token belum diuji. Lihat [catatan rilis](FINAL_RELEASE_V2.7.md).

## Identitas visual pada halaman Tentang · development

- Menyatukan judul Tentang, pengantar, visi dan misi serta informasi tim di kiri gambar semi-transparan. Gambar tampil utuh dalam rasio potret 4:5 dan jarak antarketerangan mengikuti tinggi gambar pada desktop. Pada layar kecil gambar berada di bawah teks.
- Chrome lokal lulus pada lebar 320, 390, 768 dan 1440 piksel dalam tema terang dan gelap. Pemeriksaan SEO dan verify.ps1 -Insights lulus pada pengujian lokal, termasuk mode pengurangan gerak. Belum diuji di produksi.

## Logo daun pada foto beranda · development

Logo dua daun dipindahkan ke kanan bawah foto hutan, lebar 18% hingga 96 piksel dengan opasitas 42%. Pratinjau lokal empat lebar dan uji normal serta reduced-motion lulus. Belum diterbitkan.

## Foto Program · development

Gunakan tiga unggahan pengelola untuk beranda, katalog dan detail program. WebP 640 dan 1200 piksel, bingkai 3:2 pada kartu serta koreksi tampilan CSS. Sumber asli dan jalur lama dipertahankan. Uji enam lebar, tiga detail, SEO, generator, normal dan reduced-motion lulus. Belum diterbitkan.

## Jarak antarelemen beranda · development

Mulai Keahlian, jarak bagian, judul dan kartu dirapatkan. Deskripsi Dokumentasi Kegiatan dan kontrol galeri rata kiri. Uji Chrome pada enam lebar dan pemeriksaan normal serta reduced-motion lulus. Belum diterbitkan.

## Ringkasan kegiatan dan label foto · development

Kartu beranda menampilkan 300+ partisipan dan 20+ acara dari pengelola, serta jumlah program dan artikel dari katalog. Halaman dampak dan Oxy AI menyebut sumber angka. Label foto ilustrasi dihapus dari tampilan publik. Kredit, teks alternatif dan penanda stok internal dipertahankan. Uji lokal enam lebar, normal, reduced-motion, SEO, CMS, Studio dan analitik simulasi lulus. Belum dipublikasikan.

## Footer beranda · development

Logo dan nama sejajar, jarak lebih rapat, tautan dibagi ulang dan pengaturan cookie bergabung dengan baris bawah. Kontak memakai lebar penuh pada ponsel. Pratinjau lokal diuji pada tujuh lebar dengan tombol cookie simulasi. SEO, Analytics simulasi, mode normal dan reduced-motion lulus. Belum diterbitkan.

## Judul bagian beranda · development

Sembilan judul bagian dari Keahlian hingga Kontak mengikuti tipografi Artikel Terbaru. Perbandingan Chrome 390 dan 1440 piksel memastikan tiga judul sebelumnya tetap sama. Uji normal dan reduced-motion lulus. Belum diterbitkan.

## SEO dan visibilitas merek · 17 Desember 2026 · produksi

- Selaraskan Oxygen Generation di beranda, profil, data terstruktur dan footer. Tambah halaman Topik, tautan internal, sitemap dan metadata katalog.
- Tambah validasi judul SEO, deskripsi dan canonical, pratinjau sosial dan pencarian di Studio, serta noindex pada Worker dan Studio lokal. Pertahankan persetujuan analitik.
- Tambah hero WebP 640 piksel, preload font dan akses Menu cadangan tanpa mendorong konten. Kredit gambar tetap pada sumber asli.
- Audit lokal mencakup 17 halaman, 22 rute katalog, generator, CMS, Studio dan Analytics simulasi. Lihat SEO_AUDIT.md untuk metode, batas pengukuran dan tindak lanjut Search Console.
- Rilis 9c0865b melalui main 0206881. Worker oxygen-cms versi 55bd26bd-ac71-481f-84c7-f7f02c49f83a. Sebanyak 22 berkas berubah sesuai, 34 URL sitemap merespons sukses. Login 200 dan endpoint privat 401 tanpa sesi dengan X-Robots-Tag noindex.

## V2.7 · Artikel Terbaru di beranda

Tiga kartu menampilkan masing-masing satu foto 4:3, kategori, tanggal, dan waktu baca. Artikel alat pirolisis tetap di Insights dan dikecualikan dari pemilihan beranda. Urutan laboratorium, warga, dan pengolahan sampah terverifikasi di Chrome pada tujuh lebar. Uji generator Insights, mode normal dan reduced-motion lulus. Rilis 99bb9da melalui main 3e34bae terverifikasi di GitHub Pages bersama pembaruan foto Keahlian. Delapan berkas rilis, indeks artikel, arsip Insights dan halaman pirolisis sesuai.

## V2.7 · Foto Keahlian di beranda

Climate Action memakai Foto 12 dan Waste & Circular Economy memakai Foto 2 dengan varian WebP 640 dan 1200 piksel. Foto Sustainability Communication tetap. Label ilustrasi dilepas hanya pada tiga kartu ini. Uji situs normal dan reduced-motion lulus. Setelah penyesuaian akhir posisi mesin, Chrome memuat ketiga foto dengan tinggi kartu 320 piksel pada tujuh lebar 360–1440 piksel. Percobaan awal tertahan saat pemuatan malas sebelum tata letak stabil. Uji ulang setelah posisi gulir stabil lulus. Keempat WebP terverifikasi di produksi.

## V2.7 · Penyelarasan empat referensi visual

- Portal memakai sampul ilustrasi, navigasi horizontal, panel informasi, enam bidang kajian, dan tiga judul contoh dari referensi. Contoh memiliki label konsep, noindex, tanpa sitasi mesin atau sitemap. Generator menggantinya saat ada karya resmi.
- Halaman detail mendukung afiliasi, ORCID, tanggal editorial, tujuh bagian naskah, sitasi, berbagi dan PDF bila tersedia.
- Dropdown Keahlian, Layanan dan Insights memakai panel hijau ringkas dengan ikon.
- Modul Scientific Journals di Studio memakai simulasi delapan tahap. Server lokal menyimpan JSON privat, kode Worker menggunakan records khusus admin/editor. Penulis tidak dapat membaca atau mengubah catatan. Belum ada pengiriman naskah, penugasan eksternal, unggahan privat atau publikasi otomatis.
- Uji lokal Chrome, akses Worker simulasi, CMS, Studio, generator dan analitik lulus. Rilis 468aae9 digabung ke main 7928b74. Worker oxygen-cms versi 4949f0d9-7e6b-407f-a8b6-88fb692c49e0 aktif. Sebelas berkas publik sesuai, login HTTP 200 dan akses anonim state, studio.js, review HTTP 401. Sesi pengguna produksi belum diuji ulang.

## V2.7 · Portal ilmiah (development)

- Tambah Research & Publications di Layanan, menu seluler dan navigasi cadangan. Lima artikel Insights dan materi kegiatan tetap terpisah.
- Tambah katalog statis dengan pencarian lokal, tahun dan bidang, halaman HTML per karya, metadata sitasi, sitemap, serta panduan sementara. Pengajuan ditutup.
- Tambah simulasi Telaah privat di Studio lokal. Belum ada unggahan, pengiriman ke penelaah, integrasi penelaahan online atau penerbitan otomatis.
- Uji Chrome tujuh lebar dan dua tema, filter dengan data sementara, Studio, CMS, Insights, analitik simulasi 13 halaman, serta verifikasi normal dan reduced-motion lulus. Belum diuji dengan publikasi nyata atau pada produksi.

## V2.7 — Foto sampul dan galeri

Worker `0f537737-54af-4b2f-8e9b-5916b7c5ac73` menggantikan `8d5b92f0-c397-460f-9213-146ec5f4b890`. Editor foto Super Admin menyimpan salinan WebP dan varian responsif secara atomik tanpa menimpa sumber. Pengujian Chrome, workerd, simulasi OAuth, kontrol peran dan regresi publik lulus. Login produksi merespons 200 dan skrip foto tanpa sesi merespons 401. Belum ada penyuntingan foto nyata di produksi. Templat GitHub Actions hanya diuji secara simulasi dan tidak diaktifkan.

[Desktop terang](docs/v2.7-foto-1440-light.png) · [Desktop gelap](docs/v2.7-foto-1440-dark.png) · [Ponsel terang](docs/v2.7-foto-390-light.png) · [Ponsel gelap](docs/v2.7-foto-390-dark.png)

## 16 Desember 2026 - Login Redaksi di footer

Dua belas halaman publik memakai satu tautan Login Redaksi berikon gembok. Tautan membuka Studio melalui pemeriksaan sesi di server. Pemeriksaan anonim produksi menghasilkan 401 untuk state, skrip dan metadata. Pengujian akun tanpa peran menggunakan simulasi. Pengujian Chrome, generator dan simulasi GA4 lulus.

## 16 Desember 2026 — Dashboard dan RSS di footer

Tautan langsung RSS dihapus dari footer. Feed XML dan penemuan otomatis tetap tersedia. Tautan Dashboard di sepuluh halaman dan templat Insights membuka Studio dengan sesi yang ada atau menawarkan login GitHub. Uji build Insights, simulasi GA4 dan Chrome dalam mode normal serta pengurangan gerak lulus. Tombol login daring terverifikasi tanpa masuk ke akun nyata.

## 16 Desember 2026 — Aktivasi Editorial Studio

Pemilik mengonfirmasi dashboard Super Admin berhasil dibuka melalui GitHub OAuth produksi.

Worker oxygen-cms versi `8d5b92f0-c397-460f-9213-146ec5f4b890` aktif pada infrastruktur yang ada. Migrasi D1 dan empat secret terverifikasi. Pertukaran OAuth menolak redirect melalui pemeriksaan status HTTP. Pengujian runtime terisolasi dan pembatasan akses anonim lulus. Tiga peran diuji melalui simulasi. Tidak ada push GitHub, penghapusan tabel, perubahan paket atau izin billing.

## 16 Desember 2026 — Audit kesiapan aktivasi CMS

Wrangler mempertahankan variabel dashboard dan menonaktifkan akses D1 jarak jauh untuk pengembangan. Validasi paket lokal, simulasi OAuth, penolakan ekspor tanpa kunci, Studio dua tema, GA4 simulasi dan regresi publik lulus. Pengujian belum membuktikan login GitHub melalui Worker produksi. Tidak ada migrasi atau deployment.

## 16 Desember 2026 — Konfigurasi lokal oxygen-cms

Wrangler lokal menggunakan binding DB untuk oxygen-cms-db sesuai data pemilik. Callback, izin admin, penolakan ID lain dan inisialisasi skema dua kali lulus dengan OAuth simulasi serta SQLite dalam memori. UUID belum diverifikasi langsung di akun Cloudflare. Wrangler tidak tersedia. Tidak ada operasi terhadap D1 produksi atau deployment.

## 16 Desember 2026 — V2.6 lokal

- Menambahkan [editor visual dan proses tinjauan](CMS_USER_GUIDE.md) pada Studio lama serta [backend privat](CMS_SETUP_GUIDE.md) untuk tiga peran, revisi, foto, katalog dan paket bertanda tangan.
- Uji keamanan memakai OAuth simulasi, SQLite sementara dan klon Git lokal. Chrome dua tema dan regresi V2.5 lulus. Belum ada pengujian akun, Worker, D1 dan push nyata. Tidak ada deployment atau perubahan berkas publik.

## 16 Desember 2026 — Pemisahan GitHub Pages

- Rilis e2d4ab3 membatasi main pada 88 berkas. Sebanyak 93 berkas pendukung tetap di development. Sebelumnya Pages menyajikan sumber Studio sebagai teks statis. URL tersebut kini mengembalikan 404. Riwayat dan branch publik masih dapat dibaca.
- Uji dua tema pada tujuh lebar layar, 110 URL cocok dan delapan respons 404 sesuai harapan. [Laporan](FINAL_RELEASE_V2.5.md) mencatat batas pengujian akun, email, aksesibilitas dan performa.

## 16 Desember 2026 — Rilis situs statis V2.5

- Finalisasi dari `42a6b55` untuk GitHub Pages dengan Studio lokal, pembaruan katalog, Insights dan Oxy AI. Spesifikasi lokal pemilik tidak disertakan.
- Lulus pemeriksaan generator, Studio, 120 pemeriksaan Chrome dan simulasi GA4. Uji keamanan mencakup pembatasan akses Studio, sanitasi dan pemindaian pola kredensial umum. Cakupan ini terbatas pada pengujian lokal dan tinjauan berkas.
- Worker dan CMS daring tetap nonaktif. Dashboard Google dan pengiriman email tidak diuji. Tidak ada dependensi atau layanan berbayar baru.

## 16 Desember 2026 — lanjutan V2.5 lokal di atas main 42a6b55

- Mempertahankan rilis Search Console dan GA4 serta pekerjaan lokal saat menyelaraskan development. Tidak ada publikasi V2.5.
- Menambahkan pemulihan revisi, isian visual galeri dan referensi, filter penggunaan foto serta ekspor satu entri publikasi dengan validasi metadata dan berkas lokal.
- Memperbarui hasil pencarian Oxy AI, pratinjau email, navigasi filter, data terstruktur dan pembacaan dimensi WebP. Menambahkan pemeriksaan tanpa penulisan melalui `--check`.
- Uji lokal mencakup Studio, generator, situs dua tema dan GA4 simulasi. PDF uji bersifat sintetis. Autentikasi daring, pengiriman email dan Worker produksi belum diuji. Lihat [hasil pengujian](TESTING.md).

## 16 Desember 2026 — Rilis GA4 di main

- Commit `42a6b55` dari `ce86e22` hanya memuat Analytics dan pendukungnya. Uji Chrome versi rilis lulus 118 pemeriksaan. Seluruh 35 URL produksi yang diperiksa merespons 200 dan sesuai dengan berkas rilis.
- Uji pustaka resmi dengan intersepsi lokal menemukan dan mengatasi page_view ganda, scroll semu dan sisa cookie domain. Uji akhir beranda produksi tidak menemukan permintaan GA sebelum izin atau tambahan hit setelah pencabutan. Tidak ada hit uji yang diteruskan ke GA4. Dashboard Realtime belum diperiksa.

## 16 Desember 2026 — Analytics lokal

- Integrasikan gtag.js melalui analytics.js dan dokumen kosong analytics-frame.html sesudah persetujuan. Batasi rute dan nilai event, nonaktifkan page_view otomatis, Google signals dan personalisasi iklan pada tag. Tambahkan kontrol cookie, pencabutan dan penjelasan di Kebijakan Privasi.
- Tambahkan [panduan](GOOGLE_ANALYTICS_GUIDE.md), [kamus event](ANALYTICS_EVENTS.md), aturan ZERO COST DEVELOPMENT dan tests/analytics.mjs. Simulasi Chrome meluluskan 12 halaman serta 11 event. Rangkaian V2.5 meluluskan 120 pemeriksaan. Hash verifikasi Google, sitemap dan robots tetap sama dengan awal tugas.
- Batas pengujian mencakup pengaturan akun Enhanced Measurement, pustaka Google asli, hit produksi, dampak jaringan nyata dan perangkat fisik. Tidak ada deployment atau pengaktifan biaya.

## 16 Desember 2026 — V2.5 lokal

- Tambahkan Studio dan Media Library dengan revisi privat, penyaringan, pratinjau, ekspor Markdown dan WebP. Bagikan validator dengan generator dan lewati penulisan hasil identik.
- Perluas katalog publikasi, formulir email, sitemap, Open Graph, JSON-LD dan indeks sumber Oxy AI. Pertahankan kelima artikel serta foto dan desain sebelumnya.
- Uji Node, Studio terisolasi, Chrome 120 pemeriksaan, 557 referensi lokal dan diff Git lulus. Perangkat fisik, zoom manual, Search Console, CMS terautentikasi, email nyata dan Worker produksi belum diuji. Lihat [laporan](LAPORAN_PENGEMBANGAN_V2.5.md).

## 16 Desember 2026 — Audit pascamigrasi

- Perbarui panduan penerbitan dan [laporan audit](AUDIT_WEBSITE.md) untuk https://oxygengeneration.github.io/. Pemeriksaan mencakup 139 URL internal, Chrome langsung dan 118 pemeriksaan Chrome lokal yang lulus.
- Tiga URL lama merespons 404. Worker belum dikonfigurasi di klien sehingga CORS diuji lokal. Tidak ada perubahan situs atau deployment dalam audit ini.

## 15 Desember 2026 — Foto lanskap di beranda

- Tiga kartu Artikel Terbaru memakai bingkai 16:9 dalam tiga kolom di desktop dan satu kolom hingga 640 piksel. Foto asli dan urutan artikel tetap.
- Uji Node dan Chrome headless lulus pada mode normal dan pengurangan animasi. Rasio dan susunan diuji pada lebar 390 dan 1440 piksel. Potongan foto belum ditinjau secara visual di perangkat fisik.

## 15 Desember 2026 — Migrasi alamat situs

- Perbarui URL publik ke https://oxygengeneration.github.io/ pada metadata SEO, artikel, RSS, sitemap, robots.txt, generator, konfigurasi CORS Oxy AI, pengujian dan dokumentasi.
- Uji Node serta Chrome headless dengan Insights lulus dalam mode normal dan pengurangan animasi. Pemeriksaan target lokal dan pemindaian pola kredensial umum tidak menemukan masalah.
- Pengujian tidak mencakup perangkat fisik, menu berbagi OS, seluruh layanan eksternal atau penerapan Worker Cloudflare. Pemindaian pola tidak menjamin semua jenis rahasia terdeteksi.

## 15 Desember 2026 — Pencarian di navigasi beranda

- Ikon pencarian memakai SVG. Tombol tema, cari, dan menu berukuran 44 × 44 piksel. Pada layar hingga 360 piksel, teks pendamping di bawah nama OxyGen disembunyikan.
- Chrome lokal dengan opsi `-Insights` lulus pada mode normal dan pengurangan animasi, termasuk uji posisi kontrol pada lebar 320, 360, 390 dan 430 piksel. Belum diuji di ponsel fisik.

## 15 Desember 2026 — Foto Tentang Kami

- Beranda memakai turunan WebP 640 dan 1600 piksel dari LCA.JPG karena JPG tidak tercatat di Git. Kredit foto diperbarui.
- Pengujian Chrome lokal dengan opsi `-Insights` lulus dalam mode normal dan pengurangan animasi. Dimensi kedua berkas diperiksa. Live Server dan GitHub Pages belum diuji. Node tidak tersedia di PATH.

## 15 Desember 2026 — Rilis OxyGen Insights

- Lima tulisan kegiatan dengan kredit penerbit OxyGen, tanggal penerbitan 15 Desember 2026, halaman statis, indeks pencarian, sitemap dan RSS. Tanggal tersebut tidak menyatakan waktu pelaksanaan kegiatan.
- Foto sumber, pratinjau kegiatan, dan draf rahasia tetap lokal. Penghapusan foto lama memutus tautan langsung lama.
- Uji Node dan Chrome headless lulus pada mode normal dan pengurangan animasi dengan katalog terbit. Pengujian perangkat fisik dan berbagi native masih terbatas.

## 15 Desember 2026 — Beranda ringkas dan foto pirolisis

- Mengurangi ruang vertikal bagian beranda menjadi 28–52 px per sisi. Judul Artikel Terbaru maksimal 33,6 px dan lebar foto maksimal 216 px.
- Mengganti enam foto galeri beserta salinan animasi dan entri katalog. Tombol tutup membersihkan foto besar dan mengembalikan fokus sebelum foto berikutnya dibuka.
- Menghapus enam JPG bernama kegiatan dari assets atas permintaan pemilik. Kode dan katalog lokal sudah tidak merujuk ke berkas tersebut. Tautan eksternal lama berisiko putus setelah rilis.
- Menambahkan pratinjau esai foto alat pirolisis berdasarkan konfirmasi pemilik dan melengkapi galeri artikel laboratorium, iklim serta pengolahan sampah. Tidak ada data penelitian atau tanggal baru yang diterbitkan.
- Node dan Chrome headless lulus dalam mode normal dan pengurangan animasi, termasuk enam foto galeri dan lima artikel lokal. Tangkapan layar dibuat pada desktop dan simulasi ponsel. Perangkat fisik, Live Server dan GitHub Pages belum diuji.

## 15 Desember 2026 — Dokumentasi kegiatan di beranda

- Memindahkan Artikel Terbaru sebelum Keahlian. Tiga baris berisi foto dan ringkasan menuju halaman penuh. Empat tulisan tinjauan lokal memakai templat Insights dan delapan foto asli dalam 16 varian WebP. Lihat PHOTO_MAPPING.md untuk konteks yang belum pasti dan dua nomor berkas yang tidak ditemukan.
- Pratinjau hanya dimuat di loopback saat indeks terbit kosong. Urutan sementara mengikuti nama berkas. Tanggal publikasi, penulis, dan izin penggunaan foto belum dikonfirmasi. Indeks publik tetap kosong.
- Uji Node serta Chrome lokal normal dan pengurangan animasi lulus. Pemeriksaan gambar dalam iframe awal tidak konsisten. Uji akhir memeriksa respons HTTP dan dimensi WebP kedua varian pada empat halaman. Tangkapan layar beranda dan artikel laboratorium diperiksa secara visual. Belum diuji di Live Server, perangkat fisik atau GitHub Pages.

## 15 Desember 2026 — Halaman artikel, development

- Daftar isi menandai bagian aktif. Metadata artikel mencakup teks alternatif sampul, kategori, tag, tanggal, bahasa, dan durasi baca.
- Empat draf lokal dan templat draf baru ditandai rahasia. Generator menolak naskah rahasia dan mewajibkan konfirmasi eksplisit untuk riset. Indeks publik tetap kosong.
- Uji Node dan Chrome headless lulus dalam pengujian lokal, termasuk mode pengurangan animasi. Tangkapan layar demo terang dan gelap diperbarui pada 1440 × 3588 dan 390 × 5091. Integrasi artikel menggunakan data simulasi. Clipboard dan berbagi memakai simulasi. Perangkat fisik, Live Server dan GitHub Pages belum diuji.

## 14 Desember 2026 — Halaman artikel lengkap, development

- Menyatukan target judul, foto dan Baca selengkapnya, memperbarui halaman baca dengan header gradasi, salin tautan, galeri opsional dan profil penulis. Empat kerangka draft lokal dikecualikan dari Git dan indeks publik.
- Chrome headless lulus 57 pemeriksaan per mode normal dan pengurangan animasi. Semua 33 tujuan kartu demo dan enam gambar dapat diakses secara lokal. Empat tangkapan layar halaman penuh tersedia di docs. Berbagi dan clipboard diuji melalui simulasi. Perangkat fisik dan deployment belum diuji.

## 14 Desember 2026 — Formulir Oxy AI, lokal

- Kolom pesan dan tombol Kirim lebih ringkas dengan tinggi minimum 32 px atau 36 px pada layar sentuh. Chrome headless lulus di kedua mode, termasuk pemeriksaan ukuran pada lebar 390 dan 1440 px. Belum diuji pada perangkat sentuh fisik.

## 14 Desember 2026 — Foto Tentang Kami, lokal

- Beranda memakai `assets/LCA.JPG` (2811 × 2064) dengan bingkai 4:3. Foto lama tetap di galeri. Server pratinjau mendukung ekstensi kapital.
- Foto merespons HTTP 200 secara lokal. Chrome headless lulus dalam mode normal dan pengurangan gerak. Belum diuji di GitHub Pages.

## V2.4 — 14 Desember 2026, pengembangan lokal

- Menambahkan OxyGen Insights dengan arsip lintas kategori, filter, halaman baca statis, sitasi, berbagi, bookmark, program terkait dan enam kerangka Markdown. Menyediakan delapan demo terpisah dari indeks terbit.
- Menghubungkan katalog, beranda, menu, footer, pencarian dan Oxy AI ke artikel terbit. Menambahkan dua varian WebP, RSS, metadata artikel dan pembaruan sitemap.
- Chrome headless lulus 56 pemeriksaan per mode normal dan pengurangan animasi. Uji build sementara dan tautan lokal lulus. Integrasi artikel terbit diuji memakai data simulasi. Belum ada artikel publik, uji perangkat fisik, pembaca layar, penyedia AI langsung, atau deployment.
- Enam salinan lama `kegiatan-1.jpg` hingga `kegiatan-6.jpg` di root tercatat terhapus di luar perubahan editorial. Aset utama tetap ada. Periksa kompatibilitas URL sebelum rilis.

## 14 Desember 2026 — Rilis aksen daun beranda

- Memindahkan motif transparan dari belakang judul ke sudut kanan atas foto hutan. Edge headless lulus dalam mode normal dan pengurangan gerak. Posisi dan kontras diperiksa di Live Server pada desktop dan simulasi ponsel. Belum diuji pada perangkat fisik.

## Rilis GitHub Pages 14 Desember 2026

- Menggabungkan perubahan desain, katalog, logo dan Oxy AI lokal yang dirinci dalam catatan pengembangan di bawah. Integrasi penyedia AI eksternal tetap nonaktif.
- Mempertahankan delapan salinan lama di root setelah URL checklist dan gambar lama terbukti masih aktif. Seluruh salinan cocok dengan berkas utama di `resources/` atau `assets/`.
- Edge headless melaporkan nol kegagalan pada mode normal dan pengurangan gerak. Pengujian Worker menggunakan simulasi. Perangkat fisik, pembaca layar, dan aplikasi email belum diuji.

## 14 Desember 2026 — Lambang header transparan, belum dirilis

- Header dan menu ponsel memakai SVG yang digambar ulang dari Bahan OxyGen (3).png. Logo lama tetap tersedia. Server pengujian kini menyajikan SVG.
- Edge headless lulus pada mode normal dan pengurangan gerak. Lambang putih diperiksa di Live Server pada header katalog dan Tentang dalam tema gelap. Tampilan pada perangkat fisik dan GitHub Pages belum diuji.

## 14 Desember 2026 — Header menu ringkas, belum dirilis

- Tinggi header katalog mengikuti isi. Logo kecil di kanan berukuran 68 px pada desktop dan 32 px pada ponsel. Motif dua daun dari lampiran pengguna menjadi latar khusus beranda. Foto kartu dan detail katalog diperkecil.
- Edge headless lulus pada mode normal dan pengurangan gerak. Ukuran Laporan Dampak dan Climate Action diuji pada lebar 320, 390, 768 dan 1440 px. Tampilan beranda dan Laporan Dampak diperiksa melalui Live Server pada desktop. Perangkat fisik dan GitHub Pages belum diuji.

## 14 Desember 2026 — Keahlian dan tema situs, belum dirilis

- Hero katalog memakai gradien hijau ke teal dan watermark Logo-o2. Detail empat bidang Keahlian menampilkan ringkasan, contoh fokus, tautan konsultasi dan bidang terkait. Beranda memakai hero yang lebih ringkas. Plus Jakarta Sans digunakan untuk judul dan isi. File Outfit tetap tersedia untuk kompatibilitas.
- Tema mengikuti sistem hingga pengguna memilih sendiri melalui tombol tema. Pilihan tersimpan di localStorage jika tersedia. Oxy AI mempertahankan panel kaca gelap.
- Foto ilustrasi Keahlian memakai dua WebP baru dan dua foto program yang sudah tersedia. Lihat IMAGE_CREDITS.md. Arsip kegiatan tetap dipakai untuk dokumentasi. Pemeriksaan hash tidak menemukan duplikat identik di assets/.
- Edge headless melalui tests/verify.ps1 lulus tanpa kegagalan pada mode normal dan pengurangan gerak. Pengujian Climate Action mencakup 320, 390, 768 dan 1440 piksel. Pratinjau visual lokal tema gelap diperiksa pada desktop dan iframe 390 piksel. Live Server mengembalikan HTTP 200 untuk foto Keahlian dan kedua ukuran hero beranda.
- Belum diuji pada perangkat fisik, pembaca layar, aplikasi email atau GitHub Pages. Tinjau contoh fokus bersama pengelola sebelum publikasi.

## Oxy AI — belum dirilis

- Memperbarui panel Oxy AI dengan tema Dark Glassmorphism, latar gelap cadangan, tata letak ringkas, aksen lime, serta transisi buka dan tutup yang mengikuti preferensi pengurangan gerak.
- Menambahkan asisten lingkungan bilingual melalui panel mengambang dan halaman khusus. Mode FAQ lokal memiliki riwayat sesi, pertanyaan cepat, reset, indikator pencarian, salin, dan tautan sumber.
- Menyiapkan Worker opsional untuk Workers AI atau OpenAI. Model hanya dapat memilih sumber terverifikasi. Konfigurasi daring dinonaktifkan secara bawaan.

## Pembersihan struktur — belum dirilis

- Menghapus delapan salinan root yang identik dengan versi utama berdasarkan SHA-256, dengan penghematan 1.061.953 byte dari file yang dihapus.
- Mempertahankan `content.json` di root sebagai arsip karena tiga jalur gambar programnya berbeda dari katalog aktif. Situs memakai `data/content.json`.
- Membuang aturan CSS admin dan catatan lama yang tidak dipakai serta override posisi header katalog yang tertimpa. Header, hero, font, foto dan kedua logo tetap tersedia.

## Penyempurnaan header dan hero — belum dirilis

- Menyatukan header transparan dengan gradasi Emerald–Teal beranda dan hub. Mulai 50 piksel, header sticky menampilkan gradasi semi-transparan, blur 14 piksel, dan bayangan tanpa perubahan tinggi.
- Menggunakan Lime untuk CTA, mempertahankan logo asli, serta menyediakan header terang pada halaman tanpa hero gelap.
- Menambah pengujian dua kondisi header, ambang scroll, kontras, dan stabilitas layout di desktop dan ponsel.

## V2.3 — belum dirilis

- Menerapkan palet Forest & Lime, header sticky bergradasi dengan fallback opak, navigasi berkontras gelap, dan CTA membulat.
- Menggunakan Outfit dan Plus Jakarta Sans dari berkas WOFF2 lokal. Menyamakan bobot tipografi, fokus, tombol, panel katalog, drawer, dan footer.
- Menambah pemeriksaan pemuatan font, kontras, visibilitas fokus, sticky header, dan galat konsol. Menyimpan perbandingan tangkapan layar V2.2 dan V2.3.

## V2.2 — belum dirilis

- Mendesain ulang beranda dan hub dengan tata letak editorial, foto hero responsif dan tiga foto program berlisensi.
- Menambah halaman tentang, privasi, 404, rute kemitraan, breadcrumb detail, hasil pencarian berparameter, konten terkait, dan lightbox galeri.
- Menambah metadata SEO, sitemap, robots, dan data terstruktur organisasi.
- Memperluas suite lokal dan mendokumentasikan lisensi, benchmark, preview, serta alur penerbitan yang memerlukan persetujuan.

## V2.1 — perubahan dasar yang dipertahankan

- Menambahkan validasi katalog bersama dan pesan untuk data kosong, data rusak, skema salah, serta gangguan jaringan.
- Mempertahankan akses kontak relawan dan konsultasi ketika katalog gagal dan menambahkan fallback email tanpa JavaScript.
- Menyediakan navigasi dasar tanpa skrip utama dan memastikan konten beranda tampil sejak halaman dirender.
- Memperbaiki navigasi keyboard dropdown, pemulihan fokus saat Escape, dan kontrol jeda/putar galeri.
- Menyesuaikan label katalog dan konsultasi email.
- Menambahkan dokumentasi dan pemeriksaan lokal tanpa pemasangan dependensi. Salinan URL lama dan kedua logo tetap tersedia.

## Baseline

- `0319256` Integrasi VS Code dengan GitHub.
- `e63f707` Pembaruan struktur folder situs.
- `5df8e14` Rilis awal website.
