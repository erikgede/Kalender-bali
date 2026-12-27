import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { usePengaturan } from '@/state/pengaturan';

/**
 * Getar halus: "tik" saat roller berpindah baris dan saat hari berganti (geser/panah di ring, geser di mode bulan,
 * geser pop-out), ketukan ringan saat tumpukan kartu rahinan mengembang dan saat tiba di hari ini atau tanggal 1.
 * Bisa dimatikan di Pengaturan (Getar halus); di HP juga ikut sakelar getar sentuh sistem.
 * Modul native baru aktif setelah build APK/AAB berikutnya; sebelum itu (dan di web) panggilan ini diam.
 */
export type JenisGetar = 'tik' | 'ketuk' | 'hapus';

const JEDA_TIK = 45; // ms; gulir cepat tidak jadi dengung
let tikTerakhir = 0;

export function getarkan(j: JenisGetar) {
  if (Platform.OS === 'web') return;
  try {
    if (j === 'tik') {
      const n = Date.now();
      if (n - tikTerakhir < JEDA_TIK) return;
      tikTerakhir = n;
      Haptics.selectionAsync().catch(() => {});
    } else if (j === 'hapus') {
      // Lebih tegas dari ketukan biasa: ada data yang hilang.
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  } catch {
    // Getar hanya hiasan: modul belum ada = diam.
  }
}

/** Hook: fungsi getar yang menghormati sakelar Getar halus. */
export function useGetar() {
  const { getarHalus } = usePengaturan();
  return useCallback((j: JenisGetar) => getarHalus && getarkan(j), [getarHalus]);
}

/** Jenis getar saat hari berganti (pemilik 20 Des): "tik" biasa, sedikit lebih terasa di hari ini atau tanggal 1. */
export function getarHari(tanggal: number, hariIni: boolean): JenisGetar {
  return hariIni || tanggal === 1 ? 'ketuk' : 'tik';
}
