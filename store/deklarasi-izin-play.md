# Izin Android & deklarasi Play Console (rilis 0.2.x)

Dasar: manifest APK `android-uji-18` (0.2.0, build 24, targetSdk 36) dibedah 16 Des, ditambah perubahan PR ini.

## Izin setelah PR ini

| Izin | Dipakai untuk | Status |
|---|---|---|
| POST_NOTIFICATIONS | Pengingat rahinan/otonan/libur | tetap |
| RECEIVE_BOOT_COMPLETED | Menjadwalkan ulang notifikasi setelah HP dinyalakan ulang | tetap |
| **SCHEDULE_EXACT_ALARM** | Notifikasi datang tepat jam (tanpa ini Android 12+ boleh menunda beberapa menit) | **baru**, pengguna yang mengizinkan di layar "Agar pengingat tidak telat" |
| FOREGROUND_SERVICE_MEDIA_PLAYBACK | Dulu untuk Puja Tri Sandya saat HP dikunci | **dilepas sejak build 24 Des 2026** (`enableBackgroundPlayback: false`), jadi deklarasi dan video tidak perlu |
| VIBRATE, WAKE_LOCK, MODIFY_AUDIO_SETTINGS | Getar notifikasi, pemutar suara | tetap |
| INTERNET, ACCESS_NETWORK_STATE | Update OTA, Saran & Laporan | tetap |
| SYSTEM_ALERT_WINDOW | Bawaan Expo, tidak dipakai | **diblokir** |
| READ_EXTERNAL_STORAGE, WRITE_EXTERNAL_STORAGE | Bawaan expo-file-system, tidak dipakai (ekspor/impor lewat lembar Bagikan & pemilih file sistem) | **diblokir** |

Izin lencana peluncur (Samsung/Huawei/OPPO badge) dan Firebase bawaan expo-notifications dibiarkan: bukan izin berbahaya dan tidak memicu formulir.

## SCHEDULE_EXACT_ALARM: tidak perlu formulir

Kebijakan Play hanya meminta deklarasi untuk **USE_EXACT_ALARM** (diberikan otomatis, khusus app alarm/kalender). Kita sengaja memakai **SCHEDULE_EXACT_ALARM**: pengguna sendiri yang mengizinkan, jadi tidak ada formulir. Sumber: [kebijakan izin Play](https://support.google.com/googleplay/android-developer/answer/9888170), [Android 14: alarm tepat ditolak secara bawaan](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms).

## Deklarasi layanan latar depan (FOREGROUND_SERVICE_MEDIA_PLAYBACK)

> **Tidak dipakai sejak 24 Des 2026.** Puja Tri Sandya disembunyikan sampai ada rekaman berizin. Teks di bawah disimpan untuk saat fitur itu kembali.

Play Console > Pantau dan tingkatkan kualitas > **Konten aplikasi** > **Layanan latar depan** ([panduan Google](https://support.google.com/googleplay/android-developer/answer/13392821)).

- **Jenis:** Pemutaran media (Media playback)
- **Kasus penggunaan:** "Melanjutkan pemutaran audio atau video dari latar belakang" / *Continue audio or video playback from the background, including streaming*
- **Deskripsi fungsi (EN, salin):**
  > The app plays the Puja Tri Sandya prayer audio (about 5 minutes) when the user taps Play on the Tri Sandya screen or taps the Tri Sandya reminder notification. A media playback foreground service keeps the prayer playing, with lock screen controls, when the user locks the phone or switches apps.
- **Dampak bila ditunda/dihentikan sistem (EN, salin):**
  > The prayer audio stops in the middle (Android stops background audio after about 3 minutes), so the user cannot finish the prayer with the phone locked.
- **Video (YouTube, tidak publik / unlisted), 20-30 detik, rekam layar HP:**
  1. Buka Kalender Bali, ketuk tombol +, pilih Puja Tri Sandya.
  2. Pilih Panjang = Lengkap, ketuk tombol Putar (suara mulai).
  3. Tekan tombol kunci HP, nyalakan layar lagi: kontrol "Puja Tri Sandya" tampil di layar kunci dan suara terus berjalan.
  4. Ketuk Jeda dari layar kunci.

Catatan: pemutaran harus dimulai oleh pengguna (ketuk Putar / ketuk notifikasi). App tidak memutar suara otomatis saat dibuka.

## Mana yang cukup OTA, mana yang butuh build baru

| Perubahan | OTA (0.2.0 yang sudah terpasang) | Build baru |
|---|---|---|
| Layar "Agar pengingat tidak telat" + tombol baterai/info aplikasi + notifikasi uji | ya | - |
| Penyimpanan aman saat app baru dibuka (perbaikan balapan muat/simpan) | ya | - |
| Izin alarm tepat waktu (baris "Alarm & pengingat tepat waktu" + Tri Sandya jenis alarm) | baris tersembunyi sampai build baru | **ya** (PR lanjutan: `android.permissions` di app.json) |
| Blokir SYSTEM_ALERT_WINDOW & storage | - | **ya** (PR lanjutan: `android.blockedPermissions`) |

Versi 0.2.0 di HP penguji tetap aman menerima OTA ini: baris izin alarm tepat waktu otomatis disembunyikan selama build belum mendeklarasikan izinnya.

Perubahan app.json (izin) sengaja dipisah ke PR lanjutan, karena setiap perubahan app.json di main otomatis memicu build APK. Patch-nya tersimpan di folder proyek `patch/izin-android-build-baru.patch`.

## Update dari versi lama tidak menghapus data

- Data disimpan di AsyncStorage dengan kunci yang sama sejak 0.1.x (`src/state/simpanan.ts`); tes `src/state/__tests__/update-data.test.ts` mengunci nama kunci, id paket, dan pemindahan pengaturan 0.1.9.
- Update lewat Play Store, App Store, atau OTA tidak menghapus data. Yang menghapus: copot pasang, "Hapus data", atau **berpindah dari APK uji (GitHub) ke versi Play Store**: tanda tangannya berbeda, jadi Android meminta copot pasang dulu. Penguji yang memakai APK uji sebaiknya Ekspor data dulu (Pengaturan > Data), lalu Impor di versi Play.
