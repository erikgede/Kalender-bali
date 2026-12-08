# Google Form untuk Saran & Laporan (masa uji)

Laporan dari menu ☰ > Saran & Laporan masuk ke Google Form milik akun Bli Bali.
Pelapor mengisi di aplikasi, lalu form terbuka **sudah terisi otomatis**; pelapor tinggal menekan **Kirim**.
Setiap laporan baru dikirim ke email akun pemilik form.

## 1. Buat form (±10 menit)

Masuk ke Google dengan akun Bli Bali, buka https://forms.google.com, pilih **Formulir kosong**.

Judul: **Saran & Laporan Kalender Bali**
Deskripsi (boleh): *Terima kasih sudah membantu menguji Kalender Bali by Bli Bali.*

Buat pertanyaan **persis dengan urutan ini** (urutan penting):

| No | Pertanyaan | Jenis | Wajib |
|---|---|---|---|
| 1 | Jenis laporan | Pilihan ganda, 4 pilihan: `Tanggal atau wewaran keliru` · `Aplikasi bermasalah` · `Usulan fitur` · `Lainnya` | Ya |
| 2 | Ceritakan (apa yang keliru / terjadi / diusulkan) | Paragraf | Ya |
| 3 | Tanggal yang dicek | Jawaban singkat | Tidak |
| 4 | Bagian yang keliru atau layar | Jawaban singkat | Tidak |
| 5 | Yang tampil di aplikasi | Jawaban singkat | Tidak |
| 6 | Jenis HP & versi aplikasi | Jawaban singkat | Tidak |
| 7 | Nama / kontak (opsional) | Jawaban singkat | Tidak |

Teks keempat pilihan di pertanyaan 1 harus sama persis (huruf besar-kecil juga), supaya terpilih otomatis.

## 2. Pengaturan

- Tab **Setelan** > **Respons**: *Kumpulkan alamat email* = **Jangan kumpulkan**; *Batasi ke 1 respons* = **mati**
  (supaya penguji tidak perlu login Google).
- Tab **Respons** > ikon ⋮ > **Dapatkan notifikasi email untuk respons baru** (centang).
- Boleh juga: tab **Respons** > **Tautkan ke Spreadsheet**, supaya semua laporan rapi di satu tabel.

## 3. Ambil link isian otomatis

1. Di form, klik ⋮ (kanan atas) > **Dapatkan link isian otomatis**.
2. Pertanyaan 1: pilih salah satu pilihan. Pertanyaan 2 sampai 7: ketik angka nomornya (`2`, `3`, … `7`).
3. Klik **Dapatkan link** > **Salin link**, lalu kirim link itu ke Claude di thread proyek.

Link itu ditempel di `LINK_ISIAN` (`src/laporan/form.ts`) untuk aplikasi dan `linkFormIsian()`
(`docs/Fitur.dc.html`) untuk demo. Selama masih kosong, tombol tetap mengirim lewat WhatsApp seperti sebelumnya.

Alamat email pemilik tidak pernah tampil di aplikasi atau demo.
