# Kalender-bali
Futuristik Kalender Bali yang cepat dan akurat, untuk IOS, Android, dan web

## Aplikasi (Expo)

Aplikasi sungguhan dibangun dengan **Expo (React Native + TypeScript)** untuk iOS, Android, dan web.
Seluruh kalender dihitung di HP (offline, tanpa server).

**Coba versi web aplikasi:** https://erikgede.github.io/Kalender-bali/app/ (aktif setelah PR digabung ke `main`).

### Struktur

- `src/mesin/` — mesin Kalender Bali, TypeScript murni (tanpa React, tanpa jaringan): pawukon & 10 wewaran,
  wuku/bhatara/ingkel, sasih (penanggal/pangelong, Purnama, Tilem, nampih), tahun Saka, rahinan, libur nasional.
  Tabel resmi di `src/mesin/data/` selalu menimpa rumus; tahun di luar tabel diberi label "perkiraan".
- `src/app/(tab)/` — beranda (`index`) dan `bulan`, dengan dock 4 tab; Cari & Pengaturan = panel mengambang di atas dock.
- `src/app/fitur/` — layar dari menu ☰ dan tombol + (rahinan setahun, Purnama-Tilem, libur, otonan, piodalan, pengingat, panduan, dll.). Tiap layar dimuat terpisah (lazy).
- `src/komponen/` — ring 3 & 10, jam, dock, panel, menu, komponen dasar (`ui.tsx`).
- `src/state/` — pengaturan (tema, huruf, animasi, ejaan, pengingat), otonan & odalan tersimpan, tanggal yang dilihat. Semua disimpan di HP.

### Menjalankan

```bash
npm install
npm test            # tes mesin kalender
npm run typecheck
npx expo start      # pindai QR dengan Expo Go (Android/iOS), atau tekan "w" untuk web
npm run web:pages   # bangun ulang versi web ke docs/app (untuk GitHub Pages)
```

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
