# Preview dan penerbitan OxyGen

Formulir konsultasi dan kemitraan tetap membuka draf mailto setelah validasi dan persetujuan. Pengunjung juga dapat membuka draf kosong. Jika organisasi memerlukan formulir tersimpan, tentukan penanggung jawab, tujuan pemrosesan, masa simpan, prosedur penghapusan, pemberitahuan privasi dan biaya. Gunakan endpoint HTTPS terpisah dengan validasi server, batas permintaan, pemeriksaan bot, pembatasan asal, pencegahan injeksi header email dan penanganan kegagalan tanpa mencatat pesan. Uji dengan data simulasi sebelum meminta persetujuan aktivasi.

Situs produksi [OxyGen](https://oxygengeneration.github.io/) berasal dari branch `main` di root [repositori GitHub](https://github.com/oxygengeneration/oxygengeneration.github.io). Setelah rilis, cocokkan [sitemap](https://oxygengeneration.github.io/sitemap.xml), [robots.txt](https://oxygengeneration.github.io/robots.txt) dan [RSS](https://oxygengeneration.github.io/feed.xml) dengan versi yang diterbitkan. Gunakan origin `https://oxygengeneration.github.io` tanpa garis miring akhir untuk CORS. Penerapan Worker memerlukan persetujuan terpisah.

## Preview lokal

1. Buka root repositori di VS Code dan gunakan branch `development`.
2. Jika ekstensi Live Server sudah tersedia, klik kanan `index.html` dan pilih **Open with Live Server**. Akses hub dari navigasi beranda agar JSON dimuat melalui HTTP.
3. Suite PowerShell di [TESTING.md](TESTING.md) menggunakan server loopback dan browser terpasang. Tambahkan `-Screenshots` untuk tangkapan viewport di `docs/`.

## Setelah ada persetujuan penerbitan

1. Tinjau diff, aset berlisensi, hasil QA, dan kondisi branch. Pastikan file publik bebas data rahasia karena proyek disajikan dari root.
2. Gunakan proses review dan gabungkan perubahan ke branch publik hanya setelah persetujuan. Pertahankan `index.html`, `.nojekyll`, dan `404.html` di root. Custom 404 GitHub Pages memakai file tersebut. [GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)
3. Periksa status GitHub Pages, beranda, URL situs yang tidak ditemukan, layanan, program, URL lama, checklist, hero responsif, dan sitemap pada domain publik.
4. Lanjutkan verifikasi Search Console sesuai [SEO_GUIDE.md](SEO_GUIDE.md). Dokumentasikan hasil live dan simpan opsi pengembalian lewat riwayat commit yang disetujui.

Periksa status rilis menurut SHA commit di GitHub Actions pada alur Pages.
