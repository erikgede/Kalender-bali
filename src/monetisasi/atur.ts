import { Platform } from 'react-native';

/**
 * Pengaturan iklan & paket bebas iklan (update setelah rilis 1 Jan 2027).
 *
 * MATI kecuali build diberi EXPO_PUBLIC_MONETISASI=1 (lihat eas.json) dan berjalan di Android.
 * Web & iOS selalu tanpa batas dan tanpa iklan sampai diputuskan lain.
 */
export const MONETISASI_AKTIF = process.env.EXPO_PUBLIC_MONETISASI === '1' && Platform.OS === 'android';

/** Batas gratis tanpa iklan. Ubah angka di sini saja. */
export const BATAS = {
  /** Otonan + odalan pura tersimpan, DIGABUNG (keputusan pemilik 13 Des: 2 orang tua + 4 anak). */
  simpan: 6,
  /** Pencarian otonan dari tanggal lahir, dihitung PER HARI (keputusan pemilik 13 Des). */
  cariPerHari: 6,
};

/** Id produk di Play Console (Monetize > Products). Harus sama persis. */
export const PRODUK = {
  /** Beli sekali, bebas iklan selamanya (In-app product, non-consumable). */
  sekali: 'bebas_iklan_selamanya',
  /** Langganan bulanan bebas iklan (Subscription, base plan bulanan). */
  bulanan: 'bebas_iklan_bulanan',
};

/** Id unit iklan berhadiah AdMob. Kosong = pakai iklan uji Google (aman untuk pengujian). */
export const UNIT_IKLAN_BERHADIAH = process.env.EXPO_PUBLIC_ADMOB_BERHADIAH ?? '';
