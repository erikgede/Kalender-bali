# Kalender-bali
Futuristik Kalender Bali yang cepat dan akurat, untuk IOS, Android, dan web

## Demo (GitHub Pages)

Demo bisa dibuka tanpa login: **https://erikgede.github.io/Kalender-bali/**

- Semua file demo ada di folder `docs/` (tidak mengganggu kode aplikasi Expo nanti).
- `docs/index.html` langsung membuka beranda (`Main.dc.html`).
- `docs/support.js` = runtime tampilan demo, `docs/logo.png` = logo, `docs/fit.js` = menyesuaikan ukuran ke layar HP.
- Data demo (tema, ring, otonan tersimpan) disimpan di browser masing-masing (localStorage).

### Cara memperbarui demo

1. Unduh file `*.dc.html` terbaru dari artifact demo Claude ke satu folder (minta Claude: "perbarui demo di GitHub Pages").
2. Jalankan `python3 scripts/ekspor-demo.py <folder>` — skrip menyalin file ke `docs/`, mengganti alamat logo, dan menyisipkan `fit.js`.
3. Commit & push ke `main`. GitHub Pages memperbarui tautan otomatis dalam 1–2 menit.

Jangan masukkan nomor HP atau nomor rekening asli sebelum peluncuran.
