# Iklan & bebas iklan

> **13 Des, SEMENTARA DIKELUARKAN (0.1.9):** APK 0.1.7 dan 0.1.8 berhenti di layar logo setelah AdMob (`react-native-google-mobile-ads`) dan `expo-iap` dipasang. Kedua modul, plugin app.json, dan sakelar (`EXPO_PUBLIC_MONETISASI=0`) dicabut; `src/monetisasi/iklan.ts` & `beli.ts` jadi versi kosong; Kebijakan Privasi kembali ke versi tanpa iklan. Slot keluarga & layar Bebas iklan tetap di kode tapi tidak aktif. Untuk memasang lagi: ambil kode asli dari commit `288decd`, pasang SATU modul dulu per APK uji (AdMob dulu, lalu expo-iap) supaya ketahuan mana yang membuat app berhenti, lalu ubah formulir Play ke Iklan = Ya. Formulir Play untuk 0.1.9: Iklan = Tidak, ID iklan = Tidak, Keamanan Data = tidak ada data dikumpulkan.

Keputusan pemilik 13 Des: iklan dan slot **ikut rilis 1 Januari 2027** (PR 46 digabung 13 Des). Formulir Play wajib diubah sebelum AAB berikutnya dikirim ke review. Selama AdMob belum menyetujui app (baru bisa setelah app terbit), iklan bisa belum tampil; app tetap memberi slot bila iklan gagal dimuat.

## Cara kerjanya di app

**Slot keluarga, seperti level game** (keputusan pemilik 13 Des):

- **6 slot gratis sejak aplikasi dipasang** (tidak diulang harian). 1 slot = 1 orang atau 1 pura.
- Slot terpakai saat menekan **"Lihat otonan"** untuk tanggal lahir baru (Cari > Otonan dan layar Otonan), atau saat menyimpan pura. Mengetik tanggal saja belum memakai slot, jadi salah ketik aman.
- Orang yang sudah dibuka lalu disimpan tidak memakai slot lagi. Membuka tanggal lahir yang sama lagi gratis selamanya.
- Slot penuh: **1 iklan berhadiah = +1 slot permanen**, langsung dipakai. Bisa juga dari tombol "Buka slot ke-7" di Otonan dan odalan saya.
- Menghapus data **tidak** mengembalikan slot (menutup celah hapus-cari).
- Pengguna lama (update dari versi tanpa iklan): data tersimpan dihitung sebagai slot terpakai; bila lebih dari 6, jatahnya ikut dinaikkan.
- Celah yang diterima: kalender tetap menampilkan wewaran tiap tanggal; pasang ulang app mengulang hitungan (data ikut hilang).
- Iklan gagal dimuat (tanpa internet, tidak ada iklan): slot tetap diberikan. Iklan ditutup sebelum selesai: tidak ada slot.
- Tampilan: meter "Slot keluarga" (lingkaran berinisial, emas = slot dari iklan), lembar "Slot keluarga sudah penuh", perayaan "+1 Slot baru terbuka!", layar Bebas iklan dengan label "Pilihan terbaik". Mockup: /mnt/project-files/screenshot/monetisasi/slot-iklan-mockup.png
- Belum dibatasi: simpan otonan dari wewaran (PR 49), dipasang setelah PR 49 digabung.

- Menu ☰ > Info > **Bebas iklan**: beli sekali, langganan bulanan, Pulihkan pembelian, Kelola langganan, Pilihan privasi iklan (muncul untuk pengguna Eropa).
- Web dan iOS: tanpa batas, tanpa iklan (belum dipasang).
- Jumlah slot gratis (`SLOT_GRATIS`) dan id produk diatur di `src/monetisasi/atur.ts`.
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

## Urutan rilis

1. Sekarang: pemilik membuat profil pembayaran Play, akun AdMob, produk bebas iklan, license tester.
2. Ubah formulir App content (Iklan = Ya, ID iklan, Keamanan Data) sebelum AAB berikutnya dikirim ke uji tertutup/produksi.
3. Claude memasang App ID & unit iklan asli, lalu build AAB baru.
4. Rilis 1 Januari. Setelah terbit, sambungkan app di AdMob ke listing Play supaya AdMob meninjau (beberapa hari).

