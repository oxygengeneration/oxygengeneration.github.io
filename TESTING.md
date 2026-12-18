# Pengujian OxyGen

## Penyuntingan setelah publikasi

Jalankan `node cms/pack.mjs` dan `node tests/cms-browser.mjs`. Uji Chrome menyimulasikan pembatalan penarikan tinjauan, klik ganda, pemblokiran saat rilis masih berjalan dan pengiriman judul baru setelah rilis selesai. Gunakan riwayat simulasi agar pengujian tidak mengirim artikel ke produksi.

## 18 Desember 2026 · Simpan dan publikasikan

Dari cms jalankan node ../tests/cms-oidc.cjs untuk memastikan workerd memverifikasi tanda tangan dan menolak redirect JWKS. Uji Chrome mengirim dua klik dengan satu dispatch simulasi. Jalankan node tests/cms-browser.mjs setelah node cms/pack.mjs. Uji perubahan mode di D1 simulasi. Untuk uji koneksi produksi tanpa naskah, perubahan TESTING.md pada development dengan pesan commit berawalan Uji koneksi Studio memicu autentikasi OIDC, build Pages main, lalu permintaan Worker ke job verify. Pastikan kedua run sukses. Job verify hanya menguji identitas dan kunci. Jika terjadi kegagalan, tinjau anotasi fase dan kode HTTP tanpa mencetak header. Uji rilis artikel nyata tetap memerlukan materi yang disetujui.

## V2.7 · Verifikasi runner

Uji token OIDC salah audience, event, branch, waktu dan run dengan node tests/cms.mjs. Perubahan workflow di development menguji OIDC asli dan build Pages untuk SHA main yang sedang tayang. Periksa run baru, bukan hanya respons API. Verifikasi byte hasil online serta penolakan akses privat. Uji rollback menggunakan tiga revisi dalam memori. Jangan menerbitkan materi sintetis.

## V2.7 · Rilis otomatis

Kemas dari development bersih dengan node cms/pack.mjs. Jalankan node tests/cms.mjs, node tests/cms-browser.mjs serta dry-run dan Miniflare di bawah. Bandingkan node tools/pages-tree.mjs dengan tree main. Uji penolakan akses, 401 GitHub, retry setelah push, paket kedaluwarsa, konflik versi dan dua rilis berturut-turut. Setelah aktivasi gunakan hanya perubahan nyata yang disetujui dan cocokkan halaman publik serta riwayat Actions. Jangan masukkan data simulasi ke D1 produksi.

## Studio V2.7

Jalankan suite V2.6 termasuk pack, uji CMS, dry run, runtime Miniflare dan regresi situs. Atur `$env:OXY_PHOTOS='1'` sebelum tes cms-browser untuk tangkapan layar dialog. Chrome memeriksa potong 1600 × 1200 menjadi 800 × 450, turunan 640, penyimpanan draf, penggantian galeri, zoom persegi, kredit dan ketersediaan foto lama. Uji Node menolak peran non-admin pada endpoint photo, foto rusak dan pasangan tidak valid. Uji adapter Actions hanya memakai SQLite dan GitHub simulasi. Tidak ada unggahan foto uji ke produksi.

## V2.6 · Studio daring

Dari folder cms jalankan `wrangler.cmd deploy --dry-run --outdir "$env:LOCALAPPDATA\OxyGenCMS-CLI\dry-build"` lalu `node.exe ../tests/cms-runtime.cjs` dengan PATH portabel sesuai panduan. Miniflare menguji paket workerd terhadap D1 dalam memori dan GitHub simulasi. Callback, penolakan pemakaian ulang state, peran dan akses aset lulus. Jangan menjalankan data uji pada database produksi.

Simulasi terbaru memeriksa redirect_uri pada pertukaran OAuth dengan token berumur terbatas. Tanpa SIGNING_KEY, Super Admin simulasi mendapat HTTP 200 untuk state dan HTTP 403 untuk package. Validasi Wrangler 4.173.1 dengan `--dry-run` membaca 55 berkas aset dan mengenali DB, ASSETS dan ORIGIN. Pemeriksaan ini tidak menjalankan migrasi atau memvalidasi secret produksi.

Dari root development jalankan perintah berikut dengan Node 22.18. Modul bawaan node:sqlite dapat menampilkan peringatan eksperimental. Gunakan jalur Node di bawah bila diperlukan.

```powershell
node cms/pack.mjs
node tests/cms.mjs
node tests/cms-browser.mjs
```

Paket lokal memakai artikel terbit dan daftar aset publik. Jalankan ulang pack setelah mengubah UI atau konten. Tes memakai database dalam memori dan respons GitHub simulasi. Tes Chrome menjalankan server loopback sementara yang memerlukan header acak khusus pengujian. Tidak ada jalur login uji dalam Worker. Empat tangkapan layar ditulis ulang di docs/v2.6-studio-*.png.

Periksa penolakan pengguna lain, callback berulang, CSRF, tipe konten, sesi, konflik, penyunting yang menyetujui tulisannya sendiri, perubahan paket dan batas permintaan. Pastikan generator memeriksa paket tanpa push. Periksa dashboard pada 360, 390, 768, 1024, 1366, 1440 dan 1920 px di kedua tema. Jalankan juga suite V2.5 di bawah. Hasil lokal 16 Desember 2026 lulus. [Syarat uji akun nyata](CMS_SETUP_GUIDE.md) masih berlaku.

## Verifikasi akhir e2d4ab3

Suite di bawah lulus dalam mode normal dan reduced-motion. Uji lebar beranda, program dan Tentang mencakup dua tema pada 360, 390, 768, 1024, 1366, 1440 dan 1920 px. Setelah deployment, periksa ulang beranda, pencarian, publikasi dan satu artikel pada matriks yang sama dengan profil baru tanpa menerima Analytics.

Bandingkan respons HTTP untuk gabungan sitemap dan daftar publik, kecuali penanda .nojekyll. Cocokkan dengan blob main dan abaikan perbedaan CRLF pada teks. Pastikan jalur Studio, Worker, pengujian, admin, draf dan halaman yang hilang menghasilkan 404. [Hasil dan batasan](FINAL_RELEASE_V2.5.md).

## GA4 Standard — 16 Desember 2026

Uji rilis terpisah dari V2.5 meluluskan 118 pemeriksaan Chrome. Pengujian tambahan menggunakan pustaka Google asli dengan intersepsi lokal seluruh hit. Pengaturan global sebelum inisialisasi mencegah page_view ganda. Beranda, artikel, pencarian dan program masing-masing mengirim satu page_view ke pencegat. Tidak ditemukan teks simulasi privat pada payload. Pencabutan menghentikan pengukuran dan membersihkan cookie host serta domain. Penerimaan data pada dashboard Google belum diperiksa.

Jalankan dari root setelah build publik dan demo, memakai Node 22.18 dan Chrome yang sudah tersedia.

```powershell
node tests/analytics.mjs "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Jika node tidak ada di PATH, gunakan `& 'C:\Program Files\Adobe\Adobe Photoshop 2026\node.exe' tests/analytics.mjs` pada komputer proyek. Tidak perlu npm. Runner membuka profil sementara Chrome, memblokir resolusi jaringan dan mengintersepsi permintaan untuk menyajikan berkas lokal pada origin simulasi. Pustaka Google diganti skrip cookie uji. Tidak ada data uji yang dikirim ke GA4.

- Periksa tepat satu referensi modul per halaman publik, lima artikel, generator tanpa tag pada demo dan review, localhost, admin, Studio dan draf. Modul memeriksa origin produksi, sehingga banner memang tidak muncul di Live Server.
- Periksa lebar 360, 390 dan 1440 dalam dua tema, tampilan banner saat Oxy AI terbuka, tutup tanpa keputusan, Terima, Tolak, pilihan tersimpan, pencabutan lewat footer dan perubahan penyimpanan dari konteks browser lain.
- Periksa tidak adanya frame dan pustaka sebelum persetujuan, jumlah permintaan tag sesudahnya, cookie simulasi, empat jenis consent, ID tujuan, satu page_view per dokumen, 11 event, parameter uji privat, referrer kosong, galat runtime dan konsol. Navigasi, Web Share dan komunikasi Google diuji dengan simulasi.
- Hasil lokal lulus. Pemeriksaan performa mencakup pemuatan defer, ukuran modul dan permintaan jaringan yang dipicu. Tidak ada skor Lighthouse atau estimasi dampak pustaka Google asli. Jalankan juga pengujian situs di bawah. Setelah izin publikasi, ikuti pemeriksaan produksi dan pengaturan Enhanced Measurement di [panduan](GOOGLE_ANALYTICS_GUIDE.md).

## V2.5 — 16 Desember 2026

Hasil setelah sinkronisasi ke 42a6b55

- Chrome meluluskan 120 pemeriksaan dalam mode normal dan reduced-motion. Studio lulus pada tujuh lebar layar dan dua tema. Simulasi GA4 mencakup 12 halaman dan 11 event tanpa mengirim data ke Google.
- Server pratinjau merespons 32 URL sitemap dan lima berkas pendukung dengan isi tidak kosong. Jalur uji draf, skrip Studio, dua sumber gambar dan konfigurasi Git menghasilkan 404. Pengujian HTTP ini memeriksa respons lokal, bukan izin akses GitHub Pages.
- Pemeriksaan generator, revisi, konflik, validasi publikasi dan indeks lulus. Seluruh 113 target lokal dalam tautan Markdown yang diperiksa tersedia. Pemindaian pola umum kunci privat dan token tidak menemukan kecocokan pada sumber yang diperiksa. Cakupan tidak termasuk riwayat Git.

Pengujian lanjutan setelah sinkronisasi ke main 42a6b55 dilakukan dari root dengan Node 22.18 dan Chrome. Gunakan jalur lengkap Node bila diperlukan. Tidak ada pemasangan paket.

```powershell
node tools/build-insights.mjs --check
node tests/studio.mjs
node tests/studio-browser.mjs
node tests/insights-build.mjs
node tests/analytics.mjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\verify.ps1 -Insights -Browser "C:\Program Files\Google\Chrome\Application\chrome.exe"
git diff --check
```

Jalankan build demo sesuai petunjuk V2.4 sebelum suite browser dan pengujian generator. Runner Studio membuat profil, draf dan tujuan unduhan sementara. Cakupannya meliputi dua tema, tujuh lebar layar, pemulihan revisi, foto, referensi, pratinjau dan ekspor publikasi. Uji Node juga memeriksa konflik versi, dokumen rusak, slug ganda dan indeks tidak sinkron. PDF simulasi hanya menguji penanda berkas. Periksa isi, keamanan, aksesibilitas dan izin dokumen nyata sebelum rilis.


Tambahkan `node tests/studio.mjs` pada rangkaian V2.4. Uji menggunakan loopback dan direktori sementara untuk revisi, konflik slug, penolakan Origin dan token salah, batas ukuran, traversal, SVG, URL berbahaya, escaping HTML, persetujuan ekspor dan dua build identik. Periksa indeks, RSS, sitemap, Oxy AI dan ketiadaan perubahan pada sumber asli.

Chrome dengan -Insights tanpa -Screenshots meluluskan 120 pemeriksaan dalam dua mode. Tambahan meliputi filter publikasi, kondisi kosong dan formulir 360 px. Untuk uji Studio, jalankan server sesuai [panduan](EDITORIAL_STUDIO_GUIDE.md), periksa lebar 360/390/768/1024/1366/1440/1920, lalu uji editor, revisi, pratinjau, Media, penolakan SVG dan konversi WebP. Gunakan profil bersih tanpa draf untuk tangkapan layar. Tangkapan V2.5 diambil terpisah dari runner V2.4.

Audit lokal memeriksa 557 referensi HTML dan CSS termasuk fragmen serta varian responsif. Pemindaian pola kunci umum tidak mendeteksi kecocokan di sumber yang diperiksa. Belum mencakup pembaca layar, zoom manual 200%, perangkat fisik, aplikasi email, PDF penelitian aktual, akun eksternal dan deployment V2.5.

## Halaman artikel lengkap

Gunakan perintah V2.4 dengan opsi `-Insights -Screenshots` di bawah. Runner juga menangkap seluruh halaman contoh dari header hingga footer di `docs/v2.4-story-full-*.png`. Frame diperpanjang untuk mengambil seluruh isi dan bilah progres merepresentasikan area yang terlihat dalam frame tersebut.

Periksa judul, gambar dan Baca selengkapnya sebagai satu tautan per kartu. Uji browser membuka artikel dari ketiga area dan kembali melalui breadcrumb, membuka URL langsung tanpa JavaScript, memeriksa tujuan kartu beranda dan pencarian dengan data simulasi, serta menguji penyalinan URL, sitasi dan Web Share melalui simulasi. Uji Node memeriksa semua kartu HTML yang dihasilkan, sumber gambar, anchor, canonical, Open Graph, JSON-LD, tabel dan grafik.

Pengujian lokal tambahan memeriksa 33 tautan kartu pada arsip dan delapan halaman demo, serta enam aset gambar yang dirujuk. Periksa lagi setelah artikel asli tersedia. Menu berbagi sistem operasi dan navigasi di perangkat fisik belum diuji.

## Insights V2.4

Jalankan dari root. Gunakan Node.js 22 atau versi kompatibel. Sesuaikan jalur Node apabila tidak ada di PATH. Tidak ada dependensi npm.

```powershell
node tools/build-insights.mjs
node tools/build-insights.mjs --demo
node tests/insights-build.mjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\verify.ps1 -Insights -Screenshots -Browser "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Tanpa `-Browser`, runner memakai Edge. Tanpa `-Screenshots`, gambar di docs tidak diganti. Opsi `-Insights` memerlukan hasil build demo. Jangan gunakan pratinjau sebagai sumber terbit. Pengujian Node menjalankan generator di folder sementara, memeriksa penolakan draft dan jalur tidak sah, escape HTML, JSON-LD, pembaruan RSS serta sitemap, hasil build berulang dan penghapusan keluaran artikel yang ditarik. Pemeriksaan lokal mencakup target tautan dan anchor demo.

Chrome headless pada 14 Desember 2026 meluluskan 56 pemeriksaan normal dan 56 pemeriksaan pengurangan animasi. Cakupan tambahan meliputi indeks dan RSS, integrasi artikel simulasi dan penyaringan draft, pencarian, filter gabungan, urutan, pagination, tampilan 320/390/820/1440, fokus, bookmark, sitasi dengan clipboard simulasi, progres, kontras teks dan tema. Tangkapan layar di docs memakai desktop 1440 × 1040 dan iframe ponsel 390 × 900.

Periksa manual dengan Tab dan Shift+Tab hingga filter, hasil, simpan dan daftar isi. Gunakan Enter, Space serta tombol panah pada kontrol asli. Uji pembesaran 200%, pembaca layar, keluaran cetak, berbagi native, persistensi bookmark setelah membuka ulang browser, PDF dan video saat tersedia. Pemeriksaan otomatis belum mencakup perangkat fisik, semua kombinasi kontras, izin berbagi, atau aksesibilitas PDF. Verifikasi domain dan URL lama setelah rilis disetujui.

## Pemeriksaan otomatis

Prasyaratnya Windows PowerShell dan Microsoft Edge yang sudah terpasang. Runner juga menerima Chrome melalui parameter `-Browser` dengan jalur lengkap menuju executable. Dari root repositori, jalankan:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\verify.ps1
```

Opsi eksekusi berlaku untuk proses PowerShell tersebut. Runner membuka server HTTP pada loopback dengan port sementara dan menjalankan browser headless dengan profil sementara di bawah `tests/`. Browser menjalankan mode normal dan pengurangan animasi. Profil dan server dibersihkan saat runner berakhir. Tidak diperlukan npm, paket tambahan, atau koneksi internet.

Pemeriksaan meliputi struktur dasar HTML, ID dan target kontrol, sintaks skrip, skema dan slug JSON, aset, anchor, rute katalog, kategori, pencarian, detail layanan, Action Finder, isi Blob unduhan, tautan checklist, draf email, respons katalog bermasalah, beranda tanpa JavaScript, simulasi skrip utama gagal, dropdown, galeri, drawer, dan lebar layout. Pemeriksaan struktur HTML menggunakan DOM browser dan aturan proyek.

## Dark Glassmorphism Oxy AI

Edge headless meluluskan 47 pemeriksaan pada mode normal dan 47 pada mode pengurangan animasi.

Pemeriksaan tampilan Edge headless memakai viewport 1440 dan 390 piksel. Pemeriksaan mencakup batas panel, radius 18 piksel, blur dan saturasi, tipografi judul, durasi transisi 250 ms, preferensi pengurangan gerak, dan pengembalian fokus saat panel ditutup. Warna header situs dibandingkan sebelum dan setelah panel dibuka untuk memeriksa pemisahan tema.

Pada perhitungan komposisi di atas latar putih, teks utama pada panel mencapai sekitar 9,65:1 dan teks sekunder pada lapisan disclaimer mencapai 5,43:1. Bubble pengguna memakai teks putih untuk rasio sekitar 4,96:1 terhadap `#087F65`. Fallback CSS menyediakan warna solid di luar blok dukungan backdrop-filter.

## Oxy AI pada 13 Desember 2026

Edge headless meluluskan 46 pemeriksaan dalam mode normal dan 46 dalam mode pengurangan animasi. Pengujian mencakup panel di seluruh halaman publik, kecocokan viewport ponsel, fokus dan Escape, pertanyaan cepat, indikator pencarian, bahasa Indonesia dan Inggris, sumber resmi, penolakan klaim tanpa sumber, salin, riwayat sesi lintas halaman, dan reset.

Worker diuji melalui simulasi permintaan di browser. Cakupannya meliputi allowlist origin, preflight, mode nonaktif, batas karakter dan ukuran request, rate limit, penolakan Turnstile, pembatas kuota harian, penolakan keluaran bebas, serta pemilihan sumber dengan adapter Workers AI dan OpenAI. Pengujian ini tidak memanggil layanan asli. Validasi Turnstile, binding Worker, dan model melalui akun Cloudflare atau OpenAI masih menunggu konfigurasi dan persetujuan.

## Pengujian setelah pembersihan struktur pada 13 Desember 2026

- Edge headless meluluskan seluruh 42 pemeriksaan dalam mode normal dan 42 dalam mode pengurangan animasi.
- Pemeriksaan rute, gambar, unduhan, katalog, header saat scroll, keyboard, responsivitas, dan fallback tetap lulus. Tidak ditemukan referensi aktif ke delapan salinan root yang dihapus. Katalog aktif dan checklist dimuat dari jalur utamanya.
- Jumlah dan nama file yang dihapus cocok dengan daftar delapan pasangan identik. `git diff --check` lulus. Pengujian berjalan melalui HTTP loopback.

## Penyempurnaan header dan hero pada 13 Desember 2026

Edge headless meluluskan 42 pemeriksaan dalam mode normal dan 42 dalam mode pengurangan animasi. Pemeriksaan memakai posisi scroll aktual dan event sintetis pada iframe agar hasil stabil. Tangkapan layar memperlihatkan hasil pada posisi awal dan setelah scroll.

Suite memeriksa keadaan transparan sebelum ambang, perubahan antara 49 dan 55 piksel, blur 14 piksel, durasi transisi 300 ms, pengembalian state saat kembali ke atas, dan posisi hero serta tinggi header yang tetap. Kasus tersebut dijalankan pada beranda dan hub di lebar 1440 dan 390 piksel. Halaman Tentang dan Privasi diperiksa dengan latar terang dan teks gelap.

Kontras minimum teks putih terhadap titik gradasi header awal adalah 6,92:1. Sesudah scroll, kontras minimumnya 5,04:1 dengan asumsi latar putih penuh di balik lapisan semi-transparan. Pengukuran ini menghitung pasangan token warna dan komposisi transparansi.

| Viewport | Sebelum scroll | Sesudah scroll 110 piksel |
|---|---|---|
| Desktop 1440 × 1000 | [Sebelum](docs/header-desktop-before.png) | [Sesudah](docs/header-desktop-after.png) |
| Ponsel 390 × 850 | [Sebelum](docs/header-mobile-before.png) | [Sesudah](docs/header-mobile-after.png) |

## Hasil V2.3 sebelum penyempurnaan header pada 13 Desember 2026

Edge headless meluluskan 39 pemeriksaan pada mode animasi normal dan 39 pada mode pengurangan animasi. Pengujian tetap mencakup seluruh rute katalog, fallback, dan layout pada viewport 360–1920 piksel. Pemeriksaan baru memastikan Outfit dan Plus Jakarta Sans berhasil dimuat dari WOFF2 lokal dengan bobot yang sesuai, header beranda dan katalog ponsel tetap sticky setelah scroll, serta Escape mengembalikan fokus ke tombol dropdown dengan outline yang terlihat. Render nominal tidak mencatat exception JavaScript, promise rejection, atau panggilan `console.error` dari kode situs.

| Pasangan warna yang diuji | Rasio kontras |
|---|---|
| Teks navigasi terhadap tiga titik gradasi, dengan asumsi latar hitam di balik header transparan | 11,15:1–11,86:1 |
| Cincin fokus gelap terhadap tiga titik gradasi pada asumsi yang sama | 7,47:1–7,94:1 |
| CTA putih di atas Forest | 9,72:1 |
| Teks gelap di atas Lime | 9,62:1 |
| Teks sekunder di atas latar utama | 7,37:1 |
| Teks terang terhadap titik paling terang gradasi gelap hero dan footer | 8,07:1 |

| Viewport | Sebelum · V2.2 | Sesudah · V2.3 |
|---|---|---|
| Desktop 1440 × 1000 | [Sebelum](docs/v2.2-desktop.png) | [Sesudah](docs/v2.3-desktop.png) |
| Ponsel 390 × 850 | [Sebelum](docs/v2.2-mobile.png) | [Sesudah](docs/v2.3-mobile.png) |

Rasio dihitung untuk kombinasi token yang tercantum. Pemeriksaan perangkat fisik, browser selain Edge, dan pembaca layar belum dijalankan untuk V2.3.

## Hasil V2.2 pada 13 Desember 2026

| Pemeriksaan | Hasil |
|---|---|
| Edge headless, animasi normal | 37 lulus, 0 gagal |
| Edge headless, pengurangan animasi | 37 lulus, 0 gagal |
| Layout beranda, katalog dan halaman Tentang | Lebar yang diminta 360, 390, 768, 1024, 1366, 1440, dan 1920 piksel diperiksa; suite juga menggunakan 820 dan 1280 piksel untuk alur menu |
| Rute dan SEO | Semua bagian hub, seluruh detail katalog, 14 URL sitemap, canonical, robots, dan halaman statis lulus |
| Aset | Referensi HTTP lokal lulus. Lima WebP baru diperiksa ukuran pikselnya melalui header file |
| Runtime | Tidak ada exception JavaScript pada pengujian render nominal. Log internal Edge untuk fitur browser yang memakai jaringan eksternal muncul karena suite mengisolasi akses ke loopback |
| Git dan dokumentasi | `git diff --check` serta tautan dokumentasi lokal yang diperiksa lulus |

Screenshot diambil dengan opsi `-Screenshots` dan ditinjau sebagai cuplikan area awal beranda. [Desktop 1440 × 1000](docs/v2.2-desktop.png) · [Ponsel 390 × 850](docs/v2.2-mobile.png)

Validasi visual pada perangkat nyata, pembaca layar, pengiriman email, dan GitHub Pages untuk V2.2 belum dijalankan.

## Hasil historis V2.1 pada 13 Desember 2026

| Pemeriksaan | Hasil |
|---|---|
| Edge headless, preferensi animasi normal | 22 lulus, 0 gagal |
| Edge headless, preferensi pengurangan animasi | 22 lulus, 0 gagal |
| Lebar viewport beranda | 1280, 820, dan 390 piksel lulus pemeriksaan lebar layout |
| Lebar viewport katalog | 820 dan 390 piksel lulus pemeriksaan lebar layout |
| Pemeriksaan whitespace Git | `git diff --check` lulus |

Percobaan awal menunjukkan fokus dapat tertunda karena transisi visibilitas. Pengujian akhir lulus setelah transisi visibilitas dilepas dan transisi dimatikan sepenuhnya pada mode pengurangan animasi. Pemeriksaan tautan dokumen dijalankan lewat HTTP loopback agar sesuai dengan cara situs dihosting.

## Pemeriksaan manual sebelum rilis

1. Pada desktop, jalankan navigasi dengan Tab, Shift+Tab, Enter, Space, panah, dan Escape. Pastikan fokus terlihat dan urutannya wajar. Uji drawer pada tablet dan ponsel.
2. Periksa beranda dan katalog pada perangkat nyata serta saat zoom. Tinjau keterbacaan menu, pemotongan foto, kontras, dan area sentuh. Uji juga dengan pembaca layar.
3. Jeda dan putar galeri. Aktifkan pengurangan animasi dari sistem dan periksa bahwa galeri dapat digeser tanpa gerakan otomatis.
4. Buka draf konsultasi dan relawan pada aplikasi email terpasang. Periksa alamat, subjek, isi draf, dan perilaku tanpa aplikasi email. Situs ini menggunakan `mailto:` dan tidak mengirim pesan dari server.
5. Klik checklist dan unduh rekomendasi Action Finder. Pastikan aplikasi dan browser perangkat dapat membuka file. Periksa tujuan dan status publik setelah deployment mendapat persetujuan.

## Batas cakupan

Suite menggunakan DOM, peristiwa keyboard sintetis, dan viewport iframe, bukan pemeriksaan visual atau perangkat fisik. Validasi HTML belum menggunakan validator kesesuaian HTML5 lengkap. Unduhan rekomendasi diperiksa pada tahap pembuatan file dan tautan, tanpa menyimpan file unduhan. Pengiriman email dan penggunaan URL lama oleh pihak luar belum diverifikasi.

## Artikel kegiatan lokal

Jika lima naskah tinjauan tersedia, jalankan juga `node tools/build-insights.mjs --review` sebelum uji Node dan Chrome Insights. Saat indeks publik kosong, periksa tiga baris sebelum Keahlian dan lima halaman kegiatan. Runner memeriksa pemuatan gambar sampul dan galeri. Opsi Screenshots menyertakan halaman laboratorium, artikel pirolisis, dan bagian beranda.

## V2.7 · Portal ilmiah

Jalankan `node tools/build-research.mjs --check`, `node tests/research.mjs`, `node tests/studio.mjs` dan `node tests/studio-browser.mjs`. Verifikasi menu Layanan, navigasi keyboard, dua tema, katalog kosong, tautan unduhan, serta tombol pengajuan nonaktif. Periksa tiga halaman konsep, metadata noindex dan tujuh bagian. Jalankan `node cms/pack.mjs` kemudian `node tests/cms.mjs` untuk menguji isolasi catatan dan CSRF dengan basis data simulasi. Gunakan data sintetis di memori untuk menguji kombinasi tahun, bidang, kata kunci dan reset. Hindari dokumen internal dalam proyek.

## SEO dan visibilitas merek

Jalankan `node tests/seo.mjs` dan `node tests/seo-browser.mjs` dari root. Uji pertama memeriksa HTML, manifest, tautan, data terstruktur dan sitemap. Uji kedua menjalankan Chrome lokal dengan koneksi luar diblokir, memeriksa rute dinamis, kandidat hero dan pergeseran awal. Lihat SEO_CHECKLIST.md untuk pengujian lengkap.
