# Enam templat OxyGen Insights

Buat kerangka melalui `node tools/build-insights.mjs --new FORMAT SLUG`. Misalnya `node tools/build-insights.mjs --new research tinjauan-iklim`. Naskah kosong berstatus draft. Definisi bagian ada di `tools/templates.mjs`. Seluruh format memakai halaman baca bersama dari `tools/layouts.mjs`.

| FORMAT | Susunan dan pemeriksaan | Contoh demo |
|---|---|---|
| education | Pertanyaan, konsep, contoh, latihan yang bisa dicoba. | [Kartu pertanyaan](examples/catatan-kelas.md) |
| research | Pertanyaan, metode, hasil, keterbatasan, implikasi. Referensi wajib. | [Membaca laporan](examples/membaca-laporan-iklim.md) |
| report | Ringkasan, periode, cakupan, temuan, versi dan hak distribusi PDF. | [Kerangka pengamatan](examples/laporan-pengamatan.md) |
| news | Inti berita, waktu, lokasi dan kontak resmi. | [Meja redaksi](examples/meja-redaksi.md) |
| field | Pembuka di lokasi, esai foto, keterangan dan refleksi. Periksa persetujuan subjek. | [Pantai](examples/esai-pantai.md) |
| opinion | Posisi, bukti, pandangan lain, simpulan dan pengungkapan kepentingan. | [Foto hutan](examples/bahasa-hutan.md) |

Format berbeda dari kategori. Field dapat dipakai untuk [Community Stories](examples/suara-warga.md) dan education untuk [Environmental Guides](examples/membaca-aliran-air.md). Delapan kategori tersedia dalam generator.

## Markdown yang didukung

Lihat [contoh esai foto](examples/esai-pantai.md) untuk galeri akhir melalui metadata gallery. Gambar dalam badan artikel tetap dapat diletakkan di antara paragraf. Gunakan heading H2 dan H3 untuk daftar isi otomatis. Profil penulis terhubung dari baris nama penulis. Tombol salin sitasi terpisah dari tombol salin URL.

Badan naskah dimulai setelah metadata JSON. Judul H1 berasal dari title. Gunakan baris kosong untuk memisahkan blok. Ini subset Markdown proyek. HTML mentah ditampilkan sebagai teks. Tautan isi menggunakan HTTPS. Daftar bertingkat, kode berpagar dan sintaks ekstensi Markdown lain belum didukung.

```markdown
## Pertanyaan utama

Tulis paragraf dengan **penekanan** dan *istilah*.

### Cara membaca

1. Periksa sumber.
2. Catat batasannya.

- Topik pertama
- Topik berikutnya

> Tulis kutipan berizin beserta sumbernya.

> [!SCIENCE] Ringkas temuan yang bisa diperiksa dan sebutkan keterbatasannya.

| Aspek | Pertanyaan |
| --- | --- |
| Data | Siapa yang mencatatnya? |

![Sungai dilihat dari udara](assets/services/water-river.webp "Foto ilustrasi · Mori M / Unsplash")
![Turbin angin](assets/services/climate-wind.webp "Foto ilustrasi · Ella Esguerra / Unsplash")
```

Baris gambar berurutan menjadi galeri. Video lokal memerlukan MP4 dan teks takarir WebVTT. Gunakan satu baris `::video assets/insights/nama.mp4 assets/insights/nama.vtt Judul video` setelah berkas yang sah tersedia. Sediakan transkrip di badan naskah.

Grafik batang horizontal memakai satu baris `::chart` diikuti objek JSON dengan `title`, `source` dan `values` berupa pasangan label dan angka nonnegatif. Gunakan satuan konsisten, minimal satu nilai positif dan data terverifikasi. Angka tersedia sebagai teks. Jangan mengganti ketidaktersediaan data dengan nol.

Rujukan di metadata memakai bentuk `{"title":"IPCC (2023). Climate Change 2023: Synthesis Report.","doi":"10.59327/ipcc/ar6-9789291691647"}`. Cocokkan dengan [registrasi penerbit](https://apps.ipcc.ch/utility/doi/detail.php?q=10.59327%2Fipcc%2Far6-9789291691647). Untuk sumber tanpa DOI, isi url HTTPS.
