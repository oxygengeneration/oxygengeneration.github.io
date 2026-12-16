# Menerbitkan OxyGen Insights

Untuk alur visual lihat [Editorial Studio](EDITORIAL_STUDIO_GUIDE.md). Studio menggunakan validator dan templat yang sama. Setelah ekspor final, tinjau perubahan sumber dan jalankan generator. Generator kini juga memelihara blok catalog di sitemap.

Website tetap dapat disajikan langsung dari root GitHub Pages. Node.js diperlukan hanya untuk mengubah naskah menjadi HTML dan memperbarui indeks. Build diuji dengan Node.js 22.18.0 tanpa npm atau paket tambahan. Jalankan dari root pada branch `development`. Jika `node` tidak ada di PATH, gunakan jalur executable Node yang tersedia.

## Pratinjau aman

```powershell
node tools/build-insights.mjs --demo
node tools/preview-insights.mjs
```

Buka [pratinjau lokal](http://127.0.0.1:5514/preview-insights/index.html). Hentikan server dengan Ctrl+C. Live Server juga dapat dipakai dari root. Delapan berkas `examples/*.md` adalah bahan latihan yang aman dibaca publik. Semua contoh tampil sebagai demo, menggunakan tanggal simulasi dan tidak menyebut nama penulis. Hasil demo diabaikan Git, diberi noindex dan tidak mengubah keluaran publik. Oxy AI di pratinjau tetap menggunakan sumber publik.

## Alur redaksi

Draf baru memakai `"confidential": true`. Simpan materi rahasia di luar root server lokal. Setelah redaksi menyetujui isi dan hak publikasi, gunakan `"confidential": false` pada salinan yang aman untuk publik sebelum memindahkannya ke `articles/`. Generator menolak naskah bertanda rahasia meskipun berstatus `published`. Riset wajib menyertakan nilai `false` secara eksplisit.

1. Buat kerangka kosong dengan `node tools/build-insights.mjs --new education judul-singkat`. Hasilnya `drafts/judul-singkat.draft.md`. Perintah menolak menimpa berkas. Lihat [enam format dan sintaks](CONTENT_TEMPLATES.md).
2. Simpan pekerjaan rahasia di ruang privat di luar root situs. Git mengabaikan `drafts/`, tetapi server lokal dapat menyajikan isinya. Jangan menaruh naskah sensitif, data narasumber atau kunci di folder proyek. Jangan unggah ZIP seluruh direktori kerja.
3. Isi metadata JSON di antara dua baris `---` dan tulis badan Markdown UTF-8. Periksa fakta, izin, aksesibilitas dan persetujuan penulis sesuai [pedoman](EDITORIAL_GUIDELINES.md).
4. Setelah disetujui untuk publik, tempatkan hanya salinan final di `articles/judul-singkat.md` dengan status `published`. Nama harus sama dengan slug. Semua berkas yang masuk repository publik dapat dibaca termasuk Markdown. Build menolak draft atau demo di direktori ini. Jika build gagal, jangan publikasikan hasil lama.
5. Jalankan pemeriksaan berikut. Sesuaikan browser menurut [TESTING.md](TESTING.md).

```powershell
node tools/build-insights.mjs
node tools/build-insights.mjs --demo
node tests/insights-build.mjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\verify.ps1 -Insights
git status --short
git diff --check
```

6. Periksa halaman detail pada `insights/<slug>.html`, arsip, program, hasil pencarian dan tautan unduhan. Tinjau sumber final, aset, kredit, HTML, `data/articles.json`, `feed.xml` dan `sitemap.xml` bersama-sama. Minta persetujuan pemilik sebelum commit, push, merge dan penerbitan. Verifikasi domain produksi setelah rilis.

## Kontrak konten

Setiap artikel terbit memiliki alamat permanen `insights/<slug>.html`. Tautan judul, thumbnail dan Baca selengkapnya menggunakan satu elemen tautan per kartu. Tombol Bagikan dan Salin tautan menggunakan URL canonical artikel terbit. Pada demo, kedua tombol memakai URL lokal tanpa parameter atau fragmen. URL lokal hanya dapat dibuka dari komputer yang menjalankan server.

Generator membaca metadata dan badan tulisan yang sama untuk setiap format. Build ulang setelah setiap perubahan. Beranda memuat tiga artikel terbit terbaru dari indeks, pencarian mencakup tag dan penulis, dan halaman program mencocokkan slug program. Bacaan terkait mengutamakan kesamaan program, kategori dan tag. Konten demo dan draft tidak dimasukkan ke alur ini.

| Metadata | Aturan |
|---|---|
| title, slug, excerpt | Judul unik, slug huruf kecil ASCII dengan tanda hubung, ringkasan mandiri. Hindari perubahan slug setelah terbit. |
| template, category, tags | Pilih format, satu kategori resmi dan array tag yang tidak kosong. |
| author, bio, reviewer | Nama dan profil faktual wajib saat terbit. Gunakan null untuk peninjau yang tidak ada. |
| datePublished, dateModified | YYYY-MM-DD. Pembaruan tidak boleh mendahului terbit atau melebihi tanggal Jakarta. |
| coverImage, imageAlt, caption, imageCredit | Jalur lokal dari root, deskripsi visual, konteks dan kredit. Masukkan kata Foto ilustrasi pada caption foto stok. |
| program | academy, reaction atau lab, mengikuti slug program di katalog. |
| references | Array objek dengan title dan url HTTPS atau doi. Gunakan [] bila tidak diperlukan. Riset harus memiliki sumber. |
| status, featured | published untuk rilis, demo untuk contoh, draft untuk kerja privat. featured bernilai boolean. Sorotan memakai artikel pilihan terbaru atau artikel pertama. |
| downloadUrl | null atau jalur PDF lokal yang ada, misalnya di resources/. |
| illustration | Default true. Gunakan false hanya pada dokumentasi yang sudah terkonfirmasi dan diizinkan. |
| gallery | Opsional. Array objek berisi image, alt, caption dan credit. Muncul sesudah referensi. Labeli ilustrasi pada caption. |

Untuk foto dokumentasi, simpan sumber aslinya dan siapkan salinan berizin dengan nama deskriptif huruf kecil tanpa spasi di `assets/insights/`. Catat asal dan izin di IMAGE_CREDITS.md. Jangan menyertakan berkas, instruksi redaksi, identitas atau data riset yang belum disetujui pada salinan terbit.

Generator memelihara hanya blok Insights di sitemap. Untuk menarik tulisan, keluarkan sumber final dari articles, jalankan build dan periksa penghapusan HTML hasil generator serta semua indeks. Pertahankan alias atau rencanakan pengalihan bila URL sudah beredar. Penghapusan tidak membersihkan riwayat Git. Jangan menyunting halaman hasil build secara manual.

## Rencana CMS dan autentikasi

CMS belum terpasang. Gunakan ruang kerja privat untuk naskah dan berkas izin. Hubungkan editor ke penyedia identitas organisasi melalui OIDC dengan MFA. Backend menangani callback, validasi sesi dan otorisasi per peran. Gunakan cookie Secure, HttpOnly dan SameSite, perlindungan CSRF, sesi terbatas dan audit perubahan. Penulis membuat revisi, peninjau memeriksa sumber, penerbit menyetujui ekspor final. Batasi GitHub App ke repo dan izin yang diperlukan. Simpan kunci hanya di pengelola rahasia backend. Backend mengekspor hanya revisi yang disetujui ke branch review, CI menjalankan build dan tes, lalu pemilik menyetujui rilis. Uji pencabutan akses, pemulihan revisi dan pemisahan draft sebelum aktivasi. Tidak ada login di frontend.

## Meninjau lima catatan kegiatan di komputer lokal

Jalankan `node tools/build-insights.mjs --review` lalu `node tools/preview-insights.mjs`. Buka [beranda lokal](http://127.0.0.1:5514/index.html) atau [arsip kegiatan](http://127.0.0.1:5514/preview-activities/index.html). Mode ini membaca naskah berstatus review di drafts/activities/ dengan templat yang sama. Sumber dan hasil pratinjau diabaikan Git. Jangan menaruh materi rahasia di folder pratinjau.

Saat belum ada artikel terbit, beranda loopback menampilkan tiga pratinjau menurut nama berkas. Setelah ada artikel terbit, beranda mengutamakan tiga terbitan terbaru menurut tanggal. Periksa pemetaan foto, izin, penulis, profil, tanggal dan program sebelum mengikuti alur terbit. Jangan menerbitkan folder pratinjau.
