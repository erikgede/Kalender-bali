import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { usePengaturan } from '@/state/pengaturan';

/**
 * Getar halus: "tik" saat roller berpindah baris, ketukan ringan saat tumpukan kartu rahinan mengembang.
 * Bisa dimatikan di Pengaturan (Getar halus); di HP juga ikut sakelar getar sentuh sistem.
 * Modul native baru aktif setelah build APK/AAB berikutnya; sebelum itu (dan di web) panggilan ini diam.
 */
export type JenisGetar = 'tik' | 'ketuk';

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
