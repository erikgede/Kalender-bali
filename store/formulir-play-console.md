# Jawaban formulir Play Console (App content)

Untuk Kalender Bali by Bli Bali, package `id.blibali.kalenderbali`, versi 0.1.6 (versionCode 10).
Disusun 13 Des 2026 dari kode di `main` dan manifest APK `android-uji-10`, bukan dari tebakan.
Tempat di Console: **Kebijakan dan program › Konten aplikasi** (*Policy and programs › App content*).
Label Console ditulis dalam dua bahasa: Indonesia / *English*.

Ubah file ini bila app berubah (iklan, login, analitik, izin baru), lalu perbarui formulir yang sama di Console.

---

## Ringkasan isi app yang diperiksa

| Hal | Temuan di kode |
|---|---|
| Akun / login | Tidak ada. |
| Server sendiri, analitik, pelacak | Tidak ada. App tidak memanggil `fetch` sama sekali. |
| Penyimpanan | Pengaturan, otonan, odalan disimpan di HP (`AsyncStorage`, `src/state/`). |
| Cadangan | `allowBackup: true` = cadangan Google milik pengguna sendiri. Ekspor/Impor membuat file JSON di HP lalu membuka lembar Bagikan (`src/data/berkas.ts`); app tidak mengunggahnya. |
| Saran & Laporan | Membuka Google Form di browser, sudah terisi teks yang ditulis pengguna + model HP/versi Android (`src/laporan/form.ts`, `src/app/fitur/saran.tsx`). Pengguna sendiri yang menekan Kirim di browser. App tidak mengirim apa pun. |
| Dukung | Menampilkan WA dan rekening, tombol salin dan buka `wa.me`. Tidak ada pembayaran di dalam app. |
| Notifikasi | Alarm Puja Tri Sandya dijadwalkan lokal di HP (`src/sandya/jadwal.ts`). Tidak memakai push/token. |
| Audio | Pemutar Tri Sandya boleh lanjut saat layar terkunci (`shouldPlayInBackground: true`). |
| Iklan | Tidak ada SDK iklan, tidak ada izin `AD_ID`. Slot sponsor kosong (belum berisi). |
| Firebase | Ikut terpasang dari `expo-notifications`, tetapi tanpa `google-services.json` sehingga tidak aktif dan tidak mengirim data. |

Izin di manifest APK 0.1.6: `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `WAKE_LOCK`, `MODIFY_AUDIO_SETTINGS`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `SYSTEM_ALERT_WINDOW`, `READ/WRITE_EXTERNAL_STORAGE` (bawaan Expo), izin lencana peluncur, `c2dm RECEIVE` (FCM bawaan).

---

## 1. Kebijakan privasi / *Privacy policy*

```
https://erikgede.github.io/Kalender-bali/privasi.html
```
(Huruf K besar wajib. Huruf k kecil = 404.)

## 2. Iklan / *Ads*

**Apakah aplikasi berisi iklan?** → **Tidak, aplikasi saya tidak berisi iklan** / *No, my app does not contain ads*.

Catatan: slot sponsor masih kosong, jadi "Tidak" benar untuk 0.1.6. Bila setelah uji tertutup dipasang jaringan iklan (AdMob dll.) **atau** kartu sponsor berisi promosi usaha, jawaban ini wajib diubah ke **Ya** sebelum versi itu dirilis, dan Keamanan Data + Kebijakan Privasi ikut diperbarui.

## 3. Akses aplikasi / *App access*

→ **Semua fungsi tersedia tanpa akses khusus** / *All functionality is available without special access*.

(Tidak ada login, kode undangan, atau langganan.)

## 4. Rating konten / *Content ratings* (kuesioner IARC)

- Alamat email: `blibaliblog@gmail.com`
- Kategori: **Referensi, Berita, atau Edukasi** / *Reference, News, or Educational*

| Pertanyaan | Jawaban |
|---|---|
| Kekerasan / *Violence* | Tidak |
| Rasa takut, horor / *Fear* | Tidak |
| Seksualitas, ketelanjangan / *Sexuality* | Tidak |
| Bahasa kasar / *Language* | Tidak |
| Zat terlarang (narkoba, alkohol, tembakau) / *Controlled substances* | Tidak |
| Humor kasar / *Crude humor* | Tidak |
| Perjudian / simulasi judi / *Gambling* | Tidak |
| Pengguna dapat berinteraksi atau bertukar konten / *Users can interact or exchange content* | Tidak (Saran & Laporan hanya dikirim ke pengembang, tidak dilihat pengguna lain) |
| Membagikan lokasi pengguna ke pengguna lain / *Shares location* | Tidak |
| Pembelian digital / *Digital purchases* | Tidak (rekening Dukung = transfer bank di luar app, bukan pembelian) |
| Akses internet tanpa batas (browser) / *Unrestricted internet* | Tidak (hanya membuka tautan tertentu: Google Form, WhatsApp) |
| Konten "NFT / kripto" | Tidak |
| Apakah aplikasi ini app browser atau mesin telusur? | Tidak |

Hasil yang diharapkan: IARC 3+, PEGI 3, ESRB Everyone, "Semua umur" / SU di Indonesia. Muatan keagamaan (Puja Tri Sandya, rahinan) tidak ditanyakan IARC dan tidak memengaruhi rating.

## 5. Target audiens dan konten / *Target audience and content*

- **Kelompok usia target**: centang **13-15, 16-17, 18 dan di atasnya**. Jangan centang di bawah 13.
  - Alasan: memilih di bawah 13 membawa app ke kebijakan Keluarga (Families), yang punya syarat tambahan dan memeriksa ketat SDK (termasuk Firebase). App ini kalender umum untuk umat dan keluarga, jadi 13+ jujur dan aman.
- **Apakah app dapat menarik minat anak-anak secara tidak sengaja?** → **Tidak** (tidak ada tokoh kartun, game, atau gaya anak).
- Bila Console menanyakan karena ada kelompok remaja: tidak ada iklan, tidak ada interaksi antar pengguna, tidak ada data yang dikumpulkan.

## 6. Keamanan Data / *Data safety*

### Rekomendasi: tidak ada data dikumpulkan

| Pertanyaan | Jawaban |
|---|---|
| Apakah app mengumpulkan atau membagikan jenis data pengguna yang diwajibkan? / *Does your app collect or share any of the required user data types?* | **Tidak** |

Setelah "Tidak", pertanyaan enkripsi dan penghapusan data tidak muncul lagi. Ringkasan di Play akan berbunyi "Tidak ada data yang dikumpulkan" dan "Tidak ada data yang dibagikan".

Dasar jawaban (definisi Google: data *dikumpulkan* = dikirim keluar HP oleh app):
- Otonan, odalan, pengaturan hanya disimpan di HP. Data yang hanya diproses di HP tidak perlu dideklarasikan.
- Cadangan otomatis Android masuk ke akun Google pengguna oleh sistem, bukan dikirim ke pengembang.
- Ekspor data: app membuat file di HP lalu pengguna sendiri memilih tujuannya lewat lembar Bagikan.
- Saran & Laporan: app hanya membuka tautan di browser. Isian (teks pengguna, model HP, nama/kontak opsional) dikirim oleh pengguna sendiri lewat Google Forms setelah ia menekan Kirim. App tidak menerima atau mengirimkannya.
- Notifikasi dijadwalkan lokal, tanpa token push.
- Firebase Messaging tidak dikonfigurasi sehingga tidak mengirim data.

### Alternatif hati-hati (bila reviewer Google mempersoalkan Saran & Laporan)

Jawab **Ya** lalu deklarasikan hanya ini, semuanya **dikumpulkan, tidak dibagikan, opsional, tujuan: Komunikasi developer** (*Developer communications*) dan **Fungsi aplikasi**:
- Info pribadi › **Nama** (opsional, kolom nama/kontak)
- Aktivitas aplikasi › **Konten buatan pengguna lainnya** (isi saran/laporan)
- Info dan performa aplikasi › **Data diagnostik lainnya** (model HP, versi Android, versi app)

Lalu: data dienkripsi saat transit = **Ya** (Google Forms memakai HTTPS); pengguna dapat meminta penghapusan = **Ya** (lewat menu Saran & Laporan / email `blibaliblog@gmail.com`, sesuai Kebijakan Privasi). Data tidak diproses sementara (*ephemeral*) = Tidak.

## 7. Iklan ID / *Advertising ID*

→ **Tidak**, app tidak memakai ID iklan. (Manifest tidak punya izin `com.google.android.gms.permission.AD_ID`.)

## 8. Aplikasi pemerintah / *Government apps*

→ **Tidak**. App tidak dibuat oleh atau atas nama instansi pemerintah. (Daftar libur nasional hanya informasi.)

## 9. Fitur keuangan / *Financial features*

→ **Aplikasi saya tidak menyediakan fitur keuangan** / *My app doesn't provide any financial features*.

(Layar Dukung hanya menampilkan nomor rekening dan WhatsApp untuk donasi sukarela di luar app. Tidak ada pembayaran, pinjaman, dompet, atau kripto.)

## 10. Kesehatan / *Health apps*

→ **Aplikasi saya tidak memiliki fitur kesehatan** / *My app does not have any health features*.

(Puja Tri Sandya adalah pengingat ibadah, bukan meditasi/kesehatan mental atau kebugaran.)

## 11. Aplikasi berita / *News apps*

→ **Tidak**.

## 12. Izin layanan latar depan / *Foreground service permissions* (WAJIB, dari manifest)

Manifest 0.1.6 berisi `FOREGROUND_SERVICE_MEDIA_PLAYBACK` (dari `expo-audio` dengan `enableBackgroundPlayback: true`). Karena targetSdk 36, Play Console meminta deklarasi ini sebelum rilis, termasuk link video.

- Jenis: **Pemutaran media** / *Media playback*
- Tugas yang memakai izin (pilih yang mirip): **Pemutaran audio latar belakang** / *Background audio playback*
- Deskripsi (tempel):

  > Kalender Bali has a built-in player for the Puja Tri Sandya prayer audio (the Gayatri verse or the full prayer), which users start themselves from the Tri Sandya screen or by tapping the daily prayer reminder. The media playback foreground service keeps this audio playing when the user locks the screen or switches to another app during prayer. Playback always starts from a user action, can be paused or stopped at any time, and ends when the recording ends.

- Dampak bila ditunda/terganggu: audio doa berhenti di tengah saat layar terkunci, sehingga pengguna yang sedang sembahyang kehilangan tuntunan.
- **Video** (wajib, unggah ke YouTube sebagai *Tidak publik/Unlisted*, lalu tempel link-nya): rekam layar HP 20-40 detik: buka app › Pengaturan (atau panel +) › Puja Tri Sandya › tekan Putar › kunci layar (atau tekan Home) › suara tetap terdengar › buka lagi dan tekan jeda.

Pilihan lain: bila tidak ingin mengurus video, matikan `enableBackgroundPlayback` di `app.json` dan `shouldPlayInBackground` di `src/app/fitur/tri-sandya.tsx`, build ulang, dan deklarasi ini hilang. Akibatnya audio berhenti saat layar dikunci.

## 13. Pengaturan toko / *Store settings*

- **Jenis app**: Aplikasi / *App*
- **Kategori**: **Gaya Hidup** / *Lifestyle* (cadangan: *Books & Reference*). Gaya Hidup lazim untuk kalender keagamaan dan menjangkau pencarian umat.
- **Tag** (pilih maksimal 5 dari daftar Google yang muncul): Kalender, Agama/Spiritualitas, Referensi, Hari libur (sesuaikan dengan yang tersedia di daftar).
- **Detail kontak** (tampil publik di halaman toko):
  - Email: `blibaliblog@gmail.com` (wajib)
  - Telepon: kosongkan (opsional; nomor HP pribadi akan terlihat publik)
  - Situs web: `https://erikgede.github.io/Kalender-bali/` (opsional)
- **Iklan eksternal** (*External marketing*): biarkan aktif.

## 14. Lainnya yang mungkin muncul

| Formulir | Jawaban |
|---|---|
| Pelacakan COVID-19 / *COVID-19 contact tracing and status apps* | Bukan aplikasi COVID |
| Izin data sensitif (SMS, Log Panggilan, Lokasi latar, Semua file, Foto/Video, Alarm persis) | Tidak muncul: app tidak meminta izin-izin itu |
| Penghapusan akun / *Data deletion* | Tidak relevan: tidak ada akun |
| Negara | Mulai dari Indonesia (bisa tambah negara lain kapan saja) |

---

## Saran kecil sebelum rilis produksi (tidak wajib untuk uji tertutup)

Manifest masih membawa izin bawaan Expo yang tidak dipakai app: `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`. Tidak memicu formulir, tetapi bisa diblok lewat `android.blockedPermissions` di `app.json` supaya daftar izin di toko lebih bersih. Perlu build dan uji ulang.
