# Presentasi

| Alamat | Isi |
|---|---|
| `/` | Terkunci dengan password |
| `/client/` | Terbuka, Indonesia dan Inggris, 22 slide |

## Mengubah halaman yang terkunci

1. Ubah sumbernya di `private/deck/`. Folder ini tidak masuk git, jadi simpan cadangannya sendiri.
2. Jalankan `node tools/build.mjs`.
3. Commit `index.html` dan `data/`.

Password tidak ada di repo ini. Build membacanya dari `~/.config/shopify-monday-guide/password`. Untuk mengganti password, ubah file itu lalu build lagi.

## Presentasi klien

| Tombol | Fungsi |
|---|---|
| Panah kiri dan kanan, atau geser | Pindah slide |
| Huruf D | Detail, di slide 15 sampai 22 |
| Huruf T | Mode terang dan gelap |
| Huruf L | Ganti bahasa |
| Huruf P | Putar atau jeda video di slide 6 |

PDF: buka di Chrome, Print, Save as PDF, margin None, Background graphics menyala. Simpan sebagai `client/presentation.id.pdf` dan `client/presentation.en.pdf`.

Video: ubah `client/video/scene.html` dan `scene.js`, lalu jalankan `node client/video/render.mjs id` dan `en` (perlu Google Chrome dan ffmpeg).

Font: Jost, lisensi di `client/fonts/OFL.txt`.
