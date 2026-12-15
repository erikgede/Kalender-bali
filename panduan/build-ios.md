# Build iOS & TestFlight (lewat GitHub, tanpa Mac)

App iOS dibuat di server macOS GitHub (gratis untuk repo publik) dengan workflow
`.github/workflows/build-ios.yml`. Tidak memakai kuota build Expo.

Jangan pernah menempel kunci, token, atau kata sandi di chat. Semua kunci hanya diisi
di GitHub: **Settings > Secrets and variables > Actions**.

## Yang perlu disiapkan sekali (setelah akun Apple Developer aktif)

### 1. Tunggu akun aktif
Email "Welcome to the Apple Developer Program" menandakan akun siap. Cek di
https://developer.apple.com/account bahwa status Membership = aktif.

### 2. Catat Team ID
developer.apple.com/account > **Membership details** > **Team ID** (10 huruf/angka).
Simpan di GitHub sebagai **Variable** (bukan secret): nama `APPLE_TEAM_ID`.

### 3. Buat app di App Store Connect
https://appstoreconnect.apple.com > **Apps** > tombol **+** > **New App**:
- Platform: iOS
- Name: Kalender Bali (kalau sudah dipakai orang lain, coba "Kalender Bali by Bli Bali")
- Primary language: Indonesian
- Bundle ID: `id.blibali.kalenderbali` (kalau belum muncul di daftar, buat dulu di
  developer.apple.com > Certificates, IDs & Profiles > Identifiers > +, App IDs, Explicit,
  isi bundle ID yang sama; centang Push Notifications)
- SKU: `kalenderbali`
- User access: Full Access

Setelah dibuat, buka app > **App Information** > salin **Apple ID** (angka, mis. 6712345678).
Simpan di GitHub sebagai **Variable**: nama `ASC_APP_ID`.

### 4. Buat App Store Connect API key
App Store Connect > **Users and Access** > tab **Integrations** > **App Store Connect API** >
**Team Keys** (bukan Individual Key) > **+**:
- Name: `github`
- Access: **Admin** (perlu untuk membuat sertifikat & profil)

Unduh file `AuthKey_XXXXXXXXXX.p8` (hanya bisa diunduh SEKALI, simpan baik-baik).
Lalu isi tiga **Secret** di GitHub:

| Nama secret | Isi |
|---|---|
| `ASC_API_KEY_P8` | seluruh isi file .p8 (buka dengan Notepad, salin semua termasuk baris BEGIN/END) |
| `ASC_KEY_ID` | Key ID (10 karakter, tampil di daftar key) |
| `ASC_ISSUER_ID` | Issuer ID (di atas daftar key, format xxxxxxxx-xxxx-...) |

`EXPO_TOKEN` sudah ada (dipakai build Android), tidak perlu dibuat lagi.

### 5. Buat sertifikat & provisioning profile (sekali, perlu komputer apa saja)
Expo menyimpan sertifikat iOS di akun bli-bali; pembuatan pertama harus interaktif
(login Apple + kode 2FA). Bisa dari Windows, Mac, atau Linux yang ada Node.js:

```
npx eas-cli login            # akun Expo erikgede
git clone https://github.com/erikgede/Kalender-bali && cd Kalender-bali
npx eas-cli credentials -p ios
```
Pilih profil **production** > **Build Credentials** > **Set up all required credentials**,
login dengan Apple ID, ketik kode 2FA, jawab **Yes** untuk membuat Distribution Certificate
dan Provisioning Profile baru. Selesai; langkah ini tidak perlu diulang
(sertifikat berlaku 1 tahun, profil diperbarui Expo).

Tidak punya komputer? Coba langsung langkah 6 dulu: dengan API key di langkah 4, build
kadang bisa membuat sertifikat sendiri. Kalau gagal dengan pesan "Credentials are not set up",
lakukan langkah 5.

## Membuat build iOS

1. GitHub > tab **Actions** > **Build iOS (TestFlight)** > **Run workflow**.
2. Biarkan "Kirim IPA ke TestFlight" tercentang > **Run workflow**.
3. Build ±25-40 menit. File IPA juga tersimpan di bagian **Artifacts** run tersebut (14 hari).
4. Setelah Apple memproses (5-30 menit), build muncul di App Store Connect > **TestFlight**.

### Menguji di iPhone lewat TestFlight
- Pertanyaan **Export Compliance** (enkripsi) tidak akan muncul, sudah dijawab lewat
  `usesNonExemptEncryption: false` di app.json.
- **Internal Testing** (tanpa review Apple, maks 100 orang, harus ditambahkan sebagai user di
  App Store Connect): TestFlight > Internal Testing > + > tambahkan email penguji.
- **External Testing** (penguji lain lewat email/link publik, maks 10.000): butuh review beta
  Apple singkat (biasanya < 1 hari).
- Penguji memasang app **TestFlight** dari App Store, lalu menerima undangan.

## Catatan khusus iOS
- Alarm Tri Sandya: suara notifikasi iOS maks 30 detik, jadi dipakai potongan Gayatri 29,5 detik
  (`tri_sandya_*.wav`). Notifikasi lokal tidak butuh izin khusus selain izin notifikasi biasa.
- Pemutaran latar (expo-audio `enableBackgroundPlayback`) menambah mode latar "audio";
  saat review App Store, jelaskan bahwa ini untuk pemutar doa Puja Tri Sandya.
- iPad: `supportsTablet` masih aktif, jadi App Store meminta screenshot iPad
  (sudah ada di `store/screenshot`). Tampilan iPad masih seperti HP diperlebar.
- Nomor build iOS naik otomatis di Expo (sama seperti versionCode Android).
