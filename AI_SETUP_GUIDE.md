# Oxy AI · Panduan konfigurasi

## Status V2.5

Klien dan Worker berbagi pemetaan `publicEntries` dari article-index.js untuk data/articles.json. Hanya artikel published dengan jalur sesuai slug yang masuk. Materi riset berasal dari katalog yang disetujui. Pencocokan judul, topik, program dan tag memberi tautan ke halaman publik. Sumber berupa ringkasan OxyGen, tanpa penelusuran web. Tautan relatif dibuka pada origin situs, termasuk [domain resmi](https://oxygengeneration.github.io/).

Pertahankan `ALLOWED_ORIGINS = "https://oxygengeneration.github.io"`. Worker mengimpor indeks ketika dibundel. Jika diaktifkan kelak, sinkronkan ulang setelah perubahan artikel melalui rilis Worker terpisah yang disetujui. Batas tunggu pemilihan sumber 6,5 detik tidak menjamin pembatalan pemrosesan atau tagihan penyedia. Klien tetap memeriksa ID kandidat. Pengujian hanya memakai simulasi. Kredensial server, provider, Turnstile dan endpoint produksi belum diaktifkan.

## Jalankan mode lokal

Buka `index.html` atau `ai-assistant.html` melalui Live Server dari root proyek. Panel tersedia di seluruh halaman publik. Mode **FAQ lokal · tanpa AI generatif** mengambil program, layanan, keahlian, portofolio, dan publikasi dari `data/content.json`, serta FAQ Indonesia dan Inggris dari `oxy-knowledge.js`. Ringkasan katalog belum semuanya diterjemahkan. Mode Inggris memberi judul dan tautan saat deskripsi sumber hanya tersedia dalam bahasa Indonesia.

Riwayat tersimpan di `sessionStorage` pada tab, maksimal 40 pesan. Reset chat menghapus riwayat. Tidak diperlukan akun, endpoint, token, atau pemasangan dependensi untuk mode lokal. Jika katalog gagal dimuat, FAQ bawaan masih dapat digunakan. Tautan sumber mengarah ke halaman OxyGen.

## Arsitektur mode daring

Frontend mengirim satu pertanyaan setelah pengguna mengizinkannya dan menyelesaikan Turnstile. Riwayat tidak disertakan. Worker menerima JSON di `POST /api/chat`, memvalidasi asal, metode, ukuran, bahasa, dan panjang pertanyaan. Setelah validasi bot dan kuota, Worker dapat meminta model memilih satu ID dari maksimal empat sumber publik. Frontend mencocokkan ID dengan kandidat lokal lalu mengambil teks yang telah ditinjau. Respons bebas dari model tidak digunakan.

Pertanyaan yang meminta statistik, referensi ilmiah, atau regulasi dan tidak ditangani oleh basis pengetahuan mendapat pesan bahwa jawaban tidak dapat diverifikasi. Tidak ada pencarian web atau pemeriksaan regulasi otomatis. Pemilihan sumber dapat tidak cocok dengan maksud pertanyaan, sehingga jawaban menyertakan rujukan untuk diperiksa.

## Prasyarat Cloudflare

- Akun Cloudflare dengan Workers, Turnstile, Durable Objects, dan akses Workers AI jika memilih provider Cloudflare. Periksa paket dan model pada akun yang akan dipakai.
- Wrangler versi 4.36 atau lebih baru untuk binding Rate Limiting. Minta persetujuan sebelum memasang alat baru. Gunakan `worker/wrangler.toml` sebagai konfigurasi awal. [Rate Limiting Workers](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- Buat widget Turnstile untuk hostname situs yang memang diizinkan. Siapkan **sitekey publik** untuk frontend dan **secret key** untuk Worker. Worker memeriksa keberhasilan, hostname, dan action `oxy_ai`. Token diverifikasi pada server dan hanya dapat ditukarkan sekali. [Validasi Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

## Pilih provider

1. **Workers AI**. Pada `worker/wrangler.toml`, set `PROVIDER = "cloudflare"` dan isi `WORKERS_AI_MODEL` dengan ID model percakapan yang tersedia serta sesuai paket akun. Gunakan binding `AI`. Periksa alokasi dan biaya per model sebelum memilih. Dokumentasi Cloudflare mencantumkan alokasi gratis 10.000 Neurons per hari dan reset 00.00 UTC. Neurons bukan jumlah permintaan dan beberapa model memerlukan metode pembayaran. [Kuota dan harga Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/)
2. **OpenAI API**. Setelah biaya dan akun disetujui, set `PROVIDER = "openai"`, isi `OPENAI_MODEL` dengan model yang mendukung Responses API, dan simpan `OPENAI_API_KEY` sebagai secret Worker. Integrasi meminta keluaran singkat dengan `store: false`. Periksa kebijakan penyedia dan batas pemakaian proyek untuk pengaturan retensi serta biaya. [OpenAI Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create)

Konfigurasi repositori memakai `PROVIDER = "disabled"` dan tidak berisi ID model maupun kredensial.

## Keamanan dan batas penggunaan

- `ALLOWED_ORIGINS` harus berisi origin HTTPS yang tepat, dipisah koma jika lebih dari satu. Jangan menggunakan wildcard. CORS membatasi browser. Turnstile dan pembatas penggunaan melindungi endpoint.
- Default binding `CHAT_RATE` membatasi sekitar 6 permintaan per IP per 60 detik per lokasi Cloudflare. Atur `namespace_id` agar unik dalam akun. `DAILY_LIMIT` membatasi 100 pemanggilan model per hari UTC secara atomik lewat satu Durable Object. Permintaan yang sudah mencapai provider memakai kuota walaupun provider gagal. Batas ini menghitung pemanggilan dan bukan tagihan. [Rate Limiting Workers](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- Maksimum pertanyaan 500 karakter dan body 12.288 byte. Backend tidak mencatat isi chat atau IP pada penyimpanan aplikasi. IP digunakan untuk rate limiting dan verifikasi bot. Periksa logging platform dan pemberitahuan privasi sebelum penerbitan.
- Jangan memasukkan secret ke JavaScript publik, dokumentasi, Git, atau URL. Bila akun dan Worker telah disetujui, gunakan dashboard Secrets atau perintah berikut dari root untuk memasukkannya dengan prompt interaktif.

```powershell
wrangler secret put TURNSTILE_SECRET --config worker/wrangler.toml
# Khusus provider OpenAI yang sudah disetujui
wrangler secret put OPENAI_API_KEY --config worker/wrangler.toml
```

## Deployment setelah persetujuan

1. Tinjau akun, model, limit, dan biaya. Siapkan konfigurasi Worker dan binding Durable Object, Turnstile, serta secret yang sesuai. Gunakan lingkungan yang disetujui untuk menguji challenge, CORS, respons gagal, kuota, dan fallback.
2. Setelah izin deployment diterima, jalankan `wrangler deploy --config worker/wrangler.toml` atau proses penerbitan yang disetujui.
3. Isi `oxy-ai-config.js` dengan URL HTTPS Worker yang berakhiran `/api/chat` dan sitekey Turnstile publik. Kedua nilai diperlukan agar panel menampilkan izin mode daring. Uji host tujuan dan adapter provider sebelum menerbitkan konfigurasi frontend.
4. Untuk mematikan mode daring, kosongkan kedua konfigurasi frontend dan set `PROVIDER = "disabled"` pada Worker. Mode lokal dapat digunakan tanpa koneksi provider.

Belum ada akun, model, layanan berbayar, atau deployment yang diaktifkan oleh implementasi ini.
