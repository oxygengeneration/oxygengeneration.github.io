# OxyGen V2.6 · Persiapan Editorial Studio daring

## Aktivasi produksi terkini

Gunakan [panduan satu token](AUTOMATIC_PUBLICATION_GUIDE.md). Worker sudah memakai OIDC untuk pengambilan paket dan GITHUB_TOKEN untuk push serta build Pages di runner. Hanya ACTIONS_DISPATCH_TOKEN yang perlu disiapkan pemilik. Abaikan instruksi lama tentang token push atau pickup untuk mode publikasi.

## Acuan V2.7

Untuk konfigurasi aktif ikuti [panduan publikasi otomatis](AUTOMATIC_PUBLICATION_GUIDE.md) dan [laporan deployment](CMS_DEPLOYMENT_REPORT.md). Catatan persiapan versi sebelumnya di bawah bersifat historis.

## V2.7 · Persiapan GitHub Actions, nonaktif

[Adapter](cms/actions/bridge.mjs), [contoh antrean](cms/actions/queue.sql.example) dan [templat pemeriksaan](cms/actions/oxygen-review.yml.example) hanya tersimpan di workspace. Entry Worker tetap worker.mjs. Tidak ada workflow atau endpoint Actions aktif. Perubahan foto menggunakan tabel media yang ada.

Setelah izin terpisah, verifikasi kembali ketentuan [biaya GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Batasi pada repositori publik dan runner standar gratis. Jangan aktifkan billing, runner berbayar atau unggahan artefak. [Workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event) memerlukan izin Actions tulis yang dibatasi ke repositori tersebut. OAuth login tetap hanya untuk identitas.

Sebelum mengaktifkan, tinjau dan commit sumber generator serta pemeriksa paket yang dibutuhkan pada development. Tinjau kebijakan branch dan sesuaikan daftar berkas rilis agar workflow default branch yang disetujui tidak terhapus oleh publikasi berikutnya. Periksa ulang basis sumber CMS setelah setiap commit. Siapkan lingkungan dengan review terpisah serta kunci publik tepercaya OXYGEN_PUBLIC_JWK. Jangan menyalin kunci privat penandatanganan.

Rancangan memerlukan tabel action_jobs di D1, secret Worker ACTIONS_DISPATCH_TOKEN, secret acak minimal 40 karakter ACTIONS_PICKUP_KEY di Worker dan GitHub, serta flag ACTIONS_REVIEW bernilai enabled. Pemasangan adapter sebagai entry baru, penambahan tombol pengiriman pada status siap rilis dan pendaftaran workflow oxygen-review.yml memerlukan persetujuan lanjutan. Hanya ID tiket dikirim melalui dispatch. Paket privat maksimal 1.500.000 byte, berlaku 15 menit, diambil sekali setelah pengecekan revisi siap rilis. Tiket kedaluwarsa dibersihkan saat dispatch berikutnya. Siapkan kebijakan penghapusan ketika layanan dihentikan.

Templat berhenti setelah verifikasi dan build tanpa push. Aktivasi publikasi satu tombol memerlukan jalur tulis terpisah dengan proteksi branch dan pengujian rilis Pages. Gunakan alur paket manual hingga saat itu.

[Studio daring](https://oxygen-cms.oxygenreactiono2.workers.dev/) memakai Worker oxygen-cms dan database oxygen-cms-db yang sudah ada. Skema telah diinisialisasi. Jangan mengulang migrasi awal. [Studio lokal](http://127.0.0.1:5515/) tetap tersedia. Lihat [panduan pemula](CMS_USER_GUIDE.md) dan [laporan](LAPORAN_PENGEMBANGAN_V2.6.md).

## Arsitektur dan biaya

Dashboard V2.5 digunakan kembali. GitHub Pages melayani situs publik dari main. Worker terpisah melayani antarmuka, GitHub OAuth, akses D1 dan penandatanganan paket. GitHub OAuth dipakai untuk identitas saja. Izin menulis repositori tetap pada operator Git tepercaya di komputer penerbit.

| Pilihan | Dampak |
|---|---|
| Studio yang ada | Mempertahankan desain, format JSON di Markdown, tinjauan independen, draf privat dan generator yang sudah diuji. Organisasi bertanggung jawab atas keamanan backend. |
| [Decap dengan GitHub](https://decapcms.org/docs/github-backend/) | Menyediakan editor berbasis Git. Alur PR pada repositori publik berisiko membuka draf. Perlu integrasi autentikasi dan uji konversi metadata. |

Gunakan hanya [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) dan [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/). Saat ditinjau, batas harian masing-masing 100.000 permintaan Worker, 5 juta baris dibaca dan 100.000 baris ditulis di D1. Hitungan baris berbeda dari jumlah klik. Periksa kembali kuota akun dan [harga Worker](https://developers.cloudflare.com/workers/platform/pricing/) sebelum aktivasi. Jangan memasukkan kartu, mengaktifkan billing, paket berbayar atau trial. Hentikan jika syarat gratis tidak dapat dipastikan. Saat kuota habis gunakan Studio lokal. Jangan memindahkan draf ke Git.

## Persiapan akun setelah persetujuan pemilik

1. Gunakan Worker oxygen-cms dan D1 oxygen-cms-db yang sudah disiapkan pemilik. Tetap pada paket Free. Periksa ID di halaman database D1 dan pastikan binding DB pada Worker menunjuk ke database yang sama. Jangan membuat sumber daya tambahan.
2. Gunakan Application name **OxyGen Editorial Studio**, Homepage URL `https://oxygen-cms.oxygenreactiono2.workers.dev/` dan Authorization callback URL `https://oxygen-cms.oxygenreactiono2.workers.dev/callback`. Nilai ORIGIN sama dengan homepage tanpa garis miring akhir.
3. Ikuti [pendaftaran OAuth App GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app). Buka Settings → Developer settings → OAuth Apps → New OAuth App. Isi nama OxyGen Studio, Homepage URL dengan origin Studio, Authorization callback URL dengan origin yang sama diikuti `/callback`. Jangan aktifkan Device Flow. Gunakan aplikasi uji tersendiri untuk origin uji. Simpan Client ID dan Client Secret pada penyimpanan rahasia backend.
4. Gunakan ID numerik GitHub yang diverifikasi pemilik melalui profil API GitHub. Atur secret `ROLES` sebagai objek JSON dengan kunci berupa string ID dan nilai `writer`, `editor` atau `admin`. Siapkan dua orang berbeda untuk uji penulisan dan tinjauan. Jangan menaruh pemetaan identitas di repositori. Hapus ID untuk mencabut akses dan hapus sesi terkait dari D1.
5. Gunakan Node 22.18 atau kompatibel. Pengujian memakai SQLite dalam memori. Wrangler hanya boleh digunakan bila sudah tersedia atau pemasangan telah disetujui. Jangan gunakan mode remote untuk pengujian.
6. Konfigurasi lokal `cms/wrangler.toml` diabaikan Git. Jangan menimpanya dengan [templat](cms/wrangler.example.toml). Pertahankan `remote = false` untuk pengembangan, [run_worker_first](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) dan binding ASSETS. Jangan mengarahkan folder aset ke root proyek. Matikan pencatatan URL callback beserta query, cookie, isi permintaan dan data pribadi.
7. SIGNING_KEY sudah terpasang sebagai secret Worker. Hanya kunci publik disimpan di `~/.oxygen-studio/signing/public.jwk`. Jangan menjalankan generator ulang. Bila kunci hilang atau bocor, hentikan rilis dan lakukan rotasi terkoordinasi pada Worker dan operator.
8. Secret yang diperlukan adalah CLIENT_ID, CLIENT_SECRET, ROLES dan SIGNING_KEY. Untuk uji backend privat gunakan penyimpanan lokal yang diabaikan Git atau secret manager. Setelah otorisasi aktivasi, gunakan secret terenkripsi Worker. Jangan jalankan perintah yang otomatis membuat deployment sebelum izin. Jangan memasukkan secret ke file vars, browser, riwayat terminal, tangkapan layar atau percakapan.

## Inisialisasi D1

Wrangler portabel di komputer pengembangan tersedia melalui PowerShell tanpa instalasi global. Dari root proyek gunakan perintah berikut. Variabel PATH hanya berubah dalam sesi ini.

```powershell
$cli = Join-Path $env:LOCALAPPDATA 'OxyGenCMS-CLI'
$env:Path = "$cli\node;$cli\node_modules\.bin;$env:Path"
$env:WRANGLER_SEND_METRICS = 'false'
Set-Location cms
wrangler.cmd whoami
wrangler.cmd deploy --dry-run
```

Jika sesi belum aktif, jalankan `wrangler.cmd login --device --scopes account:read user:read` dari terminal pribadi. Ikuti petunjuk Cloudflare dan periksa kembali dengan `wrangler.cmd whoami`. Jangan membagikan kode perangkat atau URL otorisasi. Izin ini memeriksa akun dan identitas. Verifikasi Worker serta D1 dapat dilakukan secara terpisah lewat dashboard dengan akses baca.

Gunakan `--dry-run` hanya untuk validasi lokal. Konfigurasi mempertahankan variabel dashboard melalui [keep_vars](https://developers.cloudflare.com/workers/wrangler/configuration/). Jangan memasukkan nilai CLIENT_SECRET, ROLES atau SIGNING_KEY ke TOML. Perubahan kode memerlukan workers_scripts:write. Pengelolaan D1 memerlukan izin D1 tersendiri. Tidak diperlukan izin billing.

Jalankan dari folder cms dengan [Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/d1/) yang sudah tersedia. Pemeriksaan `wrangler d1 info oxygen-cms-db` membaca metadata akun. Bandingkan UUID dengan database_id lokal dan periksa binding DB di dashboard. Untuk simulasi Wrangler gunakan hanya `wrangler d1 execute oxygen-cms-db --local --file=./schema.sql`.

Migrasi produksi memerlukan persetujuan terpisah. Periksa tabel terlebih dahulu di konsol D1 dengan `SELECT name, sql FROM sqlite_master WHERE type IN ('table','index');`. Jika sudah ada data, buat cadangan privat dan cocokkan kolom serta indeks. [schema.sql](cms/schema.sql) menginisialisasi tabel yang belum ada. IF NOT EXISTS tidak memperbarui struktur lama. Bila skema berbeda, hentikan dan susun migrasi khusus.

Setelah persetujuan dan verifikasi target, gunakan `wrangler d1 execute oxygen-cms-db --remote --file=./schema.sql` satu kali atau jalankan pernyataan dari berkas tersebut lewat konsol D1. Pastikan sessions, limits, revisions, media dan records tersedia serta indeks expiry, window_end dan history terbentuk. Jangan memasukkan data simulasi ke produksi.

## Uji dan syarat aktivasi

Dari root jalankan `node cms/pack.mjs`, `node tests/cms.mjs` dan `node tests/cms-browser.mjs`. Folder cms/bundle hanya berisi salinan statis untuk Worker dan metadata sumber publik. Gunakan salinan development yang bersih dan diperiksa sebelum membuat paket aktual. Pastikan basis commit pada seed sesuai dengan development GitHub. Gunakan folder bundle baru saat berpindah lingkungan.

Sebelum deployment, uji backend pada origin HTTPS privat dengan [alur OAuth GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), PKCE S256 dan cookie Secure. Gunakan callback tepat, tanpa wildcard. Pastikan profil dengan ID di luar daftar gagal, sesi 30 menit kedaluwarsa, logout mencabut sesi, revisi penulis lain tersembunyi, approval mandiri ditolak dan tidak ada akses langsung ke seed.json, berkas Studio atau foto privat. Jalankan pengujian tiga peran dengan akun uji yang diizinkan. Ukur penggunaan CPU, kuota D1, pemulihan database serta ukuran paket. Hentikan bila ada hasil yang menyimpang. Simulasi Node tidak menggantikan uji tersebut.

## Rilis artikel dari paket

Operator menetapkan variabel lingkungan OXYGEN_PUBLIC_KEY ke jalur public.jwk tepercaya. Unduh paket di luar repositori. Dari root jalankan `node cms/release.mjs JALUR_PAKET` tanpa opsi publikasi. Pemeriksa memverifikasi tanda tangan, masa berlaku 15 menit dan basis development, lalu membangun dari klon sementara dan mencetak ringkasan perubahan. Periksa naskah, hak foto, kredit serta keluaran dengan prosedur QA terpisah. Paket yang sudah diunduh berlaku sampai kedaluwarsa walaupun siklus dibuka kembali. Hentikan rilis dan buang paket lama jika ada koreksi.

Hanya setelah izin eksplisit rilis artikel, operator dapat menambahkan `--publish` pada perintah yang sama. Opsi tersebut membuat commit, memeriksa daftar publik dan meminta push atomik development dan main ke origin resmi. Gunakan identitas Git dan pengelola kredensial sistem di host tepercaya. Jika aturan branch, kuota atau server menolak push, berhenti tanpa force push. Ikuti [panduan penerbitan](DEPLOYMENT_GUIDE.md) untuk memeriksa Actions dan HTTP. Sinkronkan branch lokal secara aman dan perbarui paket Worker setelah perubahan sumber. Tidak ada token tulis GitHub dalam Worker atau dashboard.

Publikasi katalog baru tetap melalui tinjauan manual. Salin hanya metadata yang sudah disetujui sesuai skema publik. Jangan menerbitkan tabel D1. Program dan kategori baru perlu terdaftar pada generator sebelum artikel terkait dirilis. Jika menggunakan foto baru, lengkapi IMAGE_CREDITS.md dan catatan izin sebelum rilis.

## Pemeriksaan sebelum integrasi daring

Di salinan privat yang terisolasi, gunakan generator tepercaya tanpa kredensial penerbitan. Tinjau ekspor Studio dan hak publikasi setiap aset sebelum menempatkan sumber yang disetujui. Jalankan `node tools/build-insights.mjs` di salinan tersebut, tinjau selisih, lalu jalankan `node tools/build-insights.mjs --check`. Pemeriksaan terakhir membaca keluaran tanpa mengubahnya. Hentikan proses bila ada indeks tidak sinkron atau berkas kedaluwarsa. Uji penolakan tersedia di `tests/studio.mjs`. Pemeriksaan ini tidak memberikan akses tulis ke GitHub.

Studio daring telah diterbitkan terpisah dari GitHub Pages. Gunakan [Studio lokal](EDITORIAL_STUDIO_GUIDE.md) bila koneksi layanan tidak tersedia.

## Pilihan arsitektur

[Backend GitHub Decap CMS](https://decapcms.org/docs/github-backend/) menyediakan alur penyuntingan berbasis Git. Otentikasi membutuhkan komponen server atau penyedia seperti layanan OAuth terkelola. Tinjau [klien OAuth eksternal](https://decapcms.org/docs/external-oauth-clients/). GitHub Pages hanya menyajikan berkas statis. Perubahan berbasis Git dan PR pada repositori publik bisa terlihat sebelum merge.

Untuk materi prapublikasi, pertahankan Studio lokal atau gunakan penyimpanan privat dengan backend organisasi, autentikasi OIDC dan GitHub App terbatas untuk mengekspor versi final. Decap perlu uji kompatibilitas pembacaan dan penulisan blok JSON di antara dua baris --- serta Markdown tanpa mengubah format. Jangan aktifkan jika konversi menghilangkan metadata atau mengirim draf ke repositori publik.

## Keputusan dan pengujian pemilik

1. Tentukan pengelola, peninjau, penerbit dan pemulihan akun. Periksa MFA, izin sebenarnya pada repositori, cakupan OAuth, batas API, penyimpanan, build, kuota callback, logging, retensi, pajak dan biaya penyedia. Minta persetujuan biaya dan pemasangan sebelum memulai.
2. Daftarkan aplikasi OAuth hanya setelah memilih backend. Salin callback HTTPS persis dari penyedia ke GitHub. Atur origin editor yang diizinkan secara eksplisit tanpa wildcard. Bila editor terpisah, izinkan hanya origin tersebut. Batasi redirect, verifikasi state dan sesi, simpan secret di server, aktifkan proteksi CSRF, cookie Secure/HttpOnly/SameSite serta kedaluwarsa sesi. Hindari PAT di browser dan login berbasis localStorage.
3. Batasi akses ke repositori oxygengeneration/oxygengeneration.github.io. Berikan hak minimum untuk perubahan konten dan pembuatan PR bila diperlukan. Lindungi main, wajibkan tinjauan dan tes. Uji penolakan pengguna tanpa izin serta pencabutan sesi.
4. Petakan koleksi ke articles/<slug>.md dan media ke assets/insights/. Gunakan [kontrak artikel](ARTICLE_PUBLISHING_GUIDE.md). Verifikasi status, confidential, tanggal, kategori, referensi, galeri, kredit, slug permanen dan badan Markdown. Simulasikan ekspor privat, generator, diff dan pemeriksaan kebocoran sebelum akses publik.
5. Hanya keluaran final yang disetujui dapat masuk development. Minta persetujuan rilis terpisah. Jika bermasalah, hentikan integrasi, cabut akses aplikasi dan sesi, pulihkan revisi privat serta ajukan commit koreksi yang ditinjau untuk mengembalikan keluaran terakhir yang valid. Jangan menulis ulang riwayat.
