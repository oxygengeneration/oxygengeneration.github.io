# Verifikasi Google Search Console

Berkas verifikasi resmi sudah diterbitkan pada commit `ce86e22` dan dipertahankan setelah rilis Analytics. Pertahankan nama serta isinya. Langkah berikut menjadi acuan pemilik untuk memeriksa properti dan status indeks.

1. Pemilik situs masuk ke [Search Console](https://search.google.com/search-console/) dengan akun yang berwenang.
2. Tambahkan properti **URL-prefix** persis `https://oxygengeneration.github.io/`. Pilih verifikasi file HTML sesuai [panduan Google](https://support.google.com/webmasters/answer/9008080).
3. Unduh berkas asli dari Google. Letakkan di root bersama index.html tanpa mengganti nama atau isi. Jangan membuat token sendiri. Tinjau diff berkas secara terpisah.
4. Setelah persetujuan publikasi dan deployment, periksa URL berkas di domain resmi melalui sesi tanpa login. Pastikan HTTP 200 dan isi cocok, lalu klik **Verify**. Pertahankan berkas untuk verifikasi berikutnya.
5. Di Sitemaps, kirim `sitemap.xml`. Buka [sitemap produksi](https://oxygengeneration.github.io/sitemap.xml) dan periksa status pembacaan.
6. Jalankan URL Inspection untuk [beranda](https://oxygengeneration.github.io/), [artikel](https://oxygengeneration.github.io/insights/catatan-laboratorium.html) dan [detail program](https://oxygengeneration.github.io/hub.html?section=programs&item=lab). Bandingkan hasil render, izin crawling, canonical pilihan Google dan status indeks dengan versi publik. Ajukan pengindeksan bila sesuai.

| Tanggal | Properti atau URL | Verifikasi | Sitemap | Indeks dan tindak lanjut |
|---|---|---|---|---|
| 16 Desember 2026 | Situs resmi | Berkas tayang, status akun perlu dikonfirmasi | Belum dikirim dalam pekerjaan ini | Belum diketahui |

Jangan mencatat data akun, token atau tangkapan layar privat di repositori.
