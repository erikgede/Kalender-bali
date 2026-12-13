# Iklan & bebas iklan (update setelah rilis 1 Januari 2027)

Rilis 1 Januari tetap **tanpa iklan**. PR ini baru digabung ke `main` setelah versi 1 Januari terbit di Play Store.

## Cara kerjanya di app

| Fitur | Gratis tanpa iklan | Lewat batas |
|---|---|---|
| Simpan otonan | 6 | tonton iklan singkat untuk menyimpan 1 lagi |
| Simpan odalan pura | 6 (terpisah dari otonan) | tonton iklan singkat untuk menyimpan 1 lagi |
| Cari otonan dari tanggal lahir (Cari > Otonan dan layar Otonan) | 6 tanggal berbeda **per hari** | hasil dikunci, tombol "Lihat hasil" = iklan singkat. Besok gratis lagi |
| Semua fitur lain | tanpa batas | - |

- Jenis iklan: **iklan berhadiah** (pengguna memilih menonton). Tidak ada iklan yang muncul tiba-tiba, tidak ada banner.
- Iklan gagal dimuat (tanpa internet, tidak ada iklan): fitur tetap dibuka, pengguna tidak dihukum.
- Iklan ditutup sebelum selesai: fitur tidak dibuka, bisa coba lagi.
- Tanggal yang sama dicari ulang di hari yang sama tidak dihitung dua kali.
- Data lama: pengguna yang sudah menyimpan lebih dari 6 tetap menyimpan semuanya; batas hanya berlaku untuk simpanan baru.
- Menu ☰ > Info > **Bebas iklan**: beli sekali, langganan bulanan, Pulihkan pembelian, Kelola langganan, Pilihan privasi iklan (muncul untuk pengguna Eropa).
- Web dan iOS: tanpa batas, tanpa iklan (belum dipasang).
- Angka batas dan id produk diatur di `src/monetisasi/atur.ts`. Ubah angkanya di sana saja.
- Sakelar: `EXPO_PUBLIC_MONETISASI` di `eas.json` (`"1"` = aktif). `"0"` mematikan batas, iklan, dan menu Bebas iklan (SDK tetap ikut terpasang di APK).

## Saran harga (keputusan pemilik)

- Beli sekali bebas iklan selamanya: **Rp49.000** (rentang wajar Rp49-99 ribu). Ini paket utama.
- Langganan bulanan: **Rp12.000/bulan** (rentang Rp10-15 ribu). Opsional.
- Google memotong 15% untuk penjualan di bawah 1 juta USD per tahun.

## Langkah pemilik (urut)

1. **Profil pembayaran Play** (Play Console > Setup > Payments profile). Wajib sebelum bisa membuat produk berbayar. Isi rekening bank untuk menerima uang.
2. **Akun AdMob** di https://admob.google.com dengan akun Google yang sama dengan Play Console.
   - Apps > Add app > Android > "Yes, it's listed" > cari Kalender Bali (setelah terbit 1 Jan).
   - Ad units > Add > **Rewarded** > nama "Lanjut fitur". Reward: jumlah 1, item "akses".
   - Kirim ke Claude: **App ID** (`ca-app-pub-xxxx~yyyy`) dan **Ad unit ID** (`ca-app-pub-xxxx/zzzz`). Ini bukan rahasia, boleh di chat.
   - Privacy & messaging > **European regulations (GDPR)** > buat pesan persetujuan untuk app ini, lalu Publish. Tanpa ini, pengguna Eropa tidak mendapat iklan.
   - Isi info pembayaran AdMob (alamat, rekening) supaya pendapatan bisa dicairkan.
3. **app-ads.txt**: AdMob memberi satu baris teks. Kirim ke Claude, nanti dipasang di situs pengembang yang tercantum di listing Play.
4. **Produk di Play Console** (Monetize with Play > Products). Id harus persis sama:
   - In-app products > Create: id `bebas_iklan_selamanya`, nama "Bebas iklan selamanya", harga pilihan Anda, Activate.
   - Subscriptions > Create: id `bebas_iklan_bulanan`, nama "Bebas iklan bulanan" > Add base plan: auto-renewing, 1 bulan, harga pilihan Anda, Activate.
5. **Penguji pembelian**: Setup > License testing > tambahkan email penguji. Mereka bisa "membeli" tanpa ditagih.
6. **Perbarui formulir App content** sebelum versi beriklan dirilis (lihat bawah).

Sampai App ID dan Ad unit ID asli dipasang, build memakai **iklan uji Google** (aman, tidak menghasilkan uang, tidak melanggar kebijakan).

## Yang Claude kerjakan setelah id dikirim

- Ganti `androidAppId` di `app.json` (sekarang id contoh Google `ca-app-pub-3940256099942544~3347511713`).
- Isi `EXPO_PUBLIC_ADMOB_BERHADIAH` di `eas.json` profil `production` (profil `preview` tetap iklan uji).
- Terbitkan Kebijakan Privasi baru (`npm run web:pages`), isi tanggal berlaku di `src/privasi/isi.json`.

## Perubahan formulir Play Console (App content)

Melengkapi `formulir-play-console.md` (PR 45). Ubah **sebelum** versi beriklan dikirim ke review.

**Iklan / Ads** → **Ya, aplikasi saya berisi iklan**.

**ID iklan / Advertising ID** → **Ya**. SDK AdMob menambah izin `com.google.android.gms.permission.AD_ID`. Tujuan: **Iklan atau pemasaran** (*Advertising or marketing*) dan **Analitik**.

**Keamanan Data / Data safety** → "Apakah app mengumpulkan atau membagikan data?" **Ya**. Deklarasikan untuk SDK Google Mobile Ads (sumber: https://developers.google.com/admob/android/privacy/play-data-disclosure):

| Jenis data | Dikumpulkan | Dibagikan | Tujuan |
|---|---|---|---|
| Lokasi > Perkiraan lokasi (dari IP) | Ya | Ya | Iklan, Analitik, Pencegahan penipuan |
| Aktivitas app > Interaksi app | Ya | Ya | Iklan, Analitik, Pencegahan penipuan |
| Info & performa app > Log error, Diagnostik | Ya | Ya | Analitik, Pencegahan penipuan |
| ID perangkat atau lainnya | Ya | Ya | Iklan, Analitik, Pencegahan penipuan |

- Data dienkripsi saat dikirim: **Ya**. Pengguna bisa meminta penghapusan: **Ya** (atur ulang ID iklan di Android; Saran & Laporan). Wajib atau opsional: **Wajib** untuk menampilkan iklan.
- Pembayaran diproses Google Play, app tidak menerima data kartu: tidak perlu dideklarasikan.
- Cek ulang halaman Google di atas saat mengisi, karena daftarnya bisa berubah.

**Target audiens** tetap 13+ (bukan anak-anak). Iklan diminta dengan rating maksimal T (remaja).

**Kebijakan Privasi**: teks baru sudah ada di `src/privasi/isi.json` (bagian Iklan + Pembelian bebas iklan). Terbit ke https://erikgede.github.io/Kalender-bali/privasi.html saat web dibangun ulang setelah PR ini digabung.

## Urutan rilis yang disarankan

1. 1 Januari: rilis produksi versi tanpa iklan.
2. Pemilik menyelesaikan langkah 1-5 di atas.
3. Gabung PR ini + id asli. Build AAB, kirim ke **uji tertutup** dulu, penguji mencoba iklan, beli (license tester), pulihkan, dan formulir persetujuan Eropa.
4. Ubah formulir App content, lalu promosikan ke produksi (target pertengahan Januari).

Bisa juga uji lebih awal: Actions > Build Android > Run workflow > pilih branch PR ini, maka APK uji dibuat tanpa menggabung ke `main`.
