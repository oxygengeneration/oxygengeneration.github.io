# Audit keamanan CMS V2.7

## Uji koneksi terpisah

Endpoint /actions/diagnostic hanya menerima identitas sementara dari workflow yang ditetapkan. Identitas push development dapat meminta satu jenis tiket tetap, verify, dengan pembatasan per run. Job verify di main hanya memeriksa autentikasi dan tanda tangan tantangan acak di Worker. Job ini tidak bisa mengambil draf atau melakukan push. Permintaan langsung tetap melalui sesi, CSRF, validasi, konfirmasi Super Admin dan pemeriksaan format berita atau esai foto. Audit mode disimpan di editorial_modes.

Studio menggunakan OAuth GitHub untuk identitas, daftar peran server, cookie sesi HttpOnly Secure, validasi Origin dan CSRF, batas permintaan dan respons no-store serta noindex. Penulis dibatasi ke revisi dan media privat miliknya. Naskah ilmiah hanya tersedia bagi editor dan administrator. Catatan telaah tidak memiliki jalur dispatch. Mode tunggal hanya untuk format news dan field. Identitas penulis, editor dan pengelola diverifikasi di Worker.

Paket ECDSA P-256 berlaku 15 menit. Batas otomatis 1.500.000 byte termasuk media base64. GitHub menerima tiket sekali pakai. Riwayat releases mencatat aktor, revisi, waktu, status dan run. Status mutakhir disimpan per percobaan. Riwayat ini bukan log antiubah. Periksa juga log Actions dan riwayat Git. Paket kedaluwarsa dibersihkan saat dispatch berikutnya. Cabut akses anggota yang keluar melalui ROLES.

Generator menolak perubahan di luar daftar berkas dan memeriksa sinkronisasi main. Direktori publik tidak mencakup D1, sumber artikel, kode Worker atau draf. Branch development di repositori publik tetap dapat dibaca siapa pun. Jangan menaruh bahan privat di Git. GITHUB_TOKEN hanya berlaku selama job. Job rilis dapat menulis isi satu repositori. Lindungi main dan development serta tinjau perubahan generator. Akses Worker ke GitHub dibatasi pada Actions satu repositori. Pengambilan paket produksi memerlukan JWT OIDC GitHub dengan audience khusus tiket dan pemeriksaan identitas workflow. Kunci verifikasi publik dipisahkan dari SIGNING_KEY. Jangan memberikan kredensial GitHub OAuth tambahan kepada redaksi.

Batas audit mencakup simulasi lokal, bukan pengujian penetrasi. Tidak ada unggahan PDF privat atau penerbitan jurnal otomatis. Validasi foto memeriksa header, format, ukuran dan dimensi, tanpa pemindaian malware. Verifikasi lisensi dan isi tetap tugas redaksi. Status bergantung pada GitHub API dan pembukaan kembali riwayat. Kegagalan setelah push perlu diperiksa sebelum rollback.
