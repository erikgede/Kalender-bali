/**
 * Panduan "Agar pengingat tidak telat": langkah pengaturan baterai per merek HP Android.
 * Murni (tanpa React Native) supaya bisa dites. Nama menu bisa sedikit berbeda antar versi sistem.
 */
export type Merek = 'xiaomi' | 'oppo' | 'vivo' | 'samsung' | 'huawei' | 'transsion' | 'lainnya';

/** Kenali kelompok merek dari Platform.constants (Manufacturer/Brand) Android. */
export function kenaliMerek(pabrikan?: string, brand?: string): Merek {
  const s = `${pabrikan ?? ''} ${brand ?? ''}`.toLowerCase();
  if (/xiaomi|redmi|poco/.test(s)) return 'xiaomi';
  if (/oppo|realme|oneplus/.test(s)) return 'oppo';
  if (/vivo|iqoo/.test(s)) return 'vivo';
  if (/samsung/.test(s)) return 'samsung';
  if (/huawei|honor/.test(s)) return 'huawei';
  if (/infinix|tecno|itel|transsion/.test(s)) return 'transsion';
  return 'lainnya';
}

export const NAMA_MEREK: Record<Merek, string> = {
  xiaomi: 'Xiaomi, Redmi, POCO',
  oppo: 'OPPO, realme, OnePlus',
  vivo: 'vivo, iQOO',
  samsung: 'Samsung',
  huawei: 'Huawei, Honor',
  transsion: 'Infinix, Tecno, itel',
  lainnya: 'Merek lain (Pixel, Motorola, Nokia, dll.)',
};

export const URUTAN_MEREK: Merek[] = ['xiaomi', 'oppo', 'vivo', 'samsung', 'transsion', 'huawei', 'lainnya'];

const KUNCI_TERBARU = 'Buka daftar aplikasi terbaru, tahan kartu Kalender Bali, lalu ketuk ikon gembok (Kunci).';

/** Langkah per merek. Teks = kunci terjemahan (bahasa Indonesia). */
export const LANGKAH_MEREK: Record<Merek, string[]> = {
  xiaomi: [
    'Ketuk "Buka info aplikasi", lalu nyalakan Mulai otomatis (Autostart).',
    'Di info aplikasi, ketuk Penghemat baterai, lalu pilih Tanpa batasan.',
    KUNCI_TERBARU,
  ],
  oppo: [
    'Ketuk "Buka info aplikasi", lalu Penggunaan baterai.',
    'Nyalakan Izinkan aktivitas latar belakang dan Izinkan mulai otomatis.',
    KUNCI_TERBARU,
  ],
  vivo: [
    'Buka Pengaturan HP, Baterai, lalu Konsumsi daya latar belakang tinggi. Nyalakan Kalender Bali.',
    'Buka i Manager, Manajemen aplikasi, lalu Mulai otomatis. Nyalakan Kalender Bali.',
    KUNCI_TERBARU,
  ],
  samsung: [
    'Ketuk "Buka info aplikasi", lalu Baterai, dan pilih Tidak dibatasi.',
    'Di Pengaturan HP, Baterai, Batas penggunaan latar belakang: pastikan Kalender Bali tidak ada di Aplikasi tidur atau Aplikasi tidur nyenyak.',
  ],
  huawei: [
    'Ketuk "Buka info aplikasi", lalu Baterai atau Peluncuran aplikasi.',
    'Matikan Kelola otomatis, lalu nyalakan Mulai otomatis, Mulai sekunder, dan Jalankan di latar belakang.',
    KUNCI_TERBARU,
  ],
  transsion: [
    'Ketuk "Buka info aplikasi", lalu Baterai, dan pilih Tanpa batasan.',
    'Buka Phone Master, lalu Mulai otomatis (Auto-start). Nyalakan Kalender Bali.',
    KUNCI_TERBARU,
  ],
  lainnya: ['Ketuk "Buka info aplikasi", lalu Baterai, dan pilih Tidak dibatasi.'],
};

/** Urutan tampil: merek HP ini dulu, sisanya di bawah "Merek lain". */
export function urutkanMerek(milikku: Merek): Merek[] {
  return [milikku, ...URUTAN_MEREK.filter((m) => m !== milikku)];
}
