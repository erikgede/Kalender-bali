import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useCallback } from 'react';
import { Platform } from 'react-native';
import { usePengaturan } from '@/state/pengaturan';

/**
 * Efek suara pendek dan pelan: "klik" saat roller berpindah baris, "selesai" saat tersimpan.
 * Bisa dimatikan di Pengaturan (Efek suara). Di iPhone ikut sakelar senyap; tidak menghentikan musik lain.
 */
export type Efek = 'klik' | 'selesai';

const SUMBER: Record<Efek, number> = {
  klik: require('../assets/audio/klik.wav'),
  selesai: require('../assets/audio/selesai.wav'),
};
const VOLUME: Record<Efek, number> = { klik: 0.35, selesai: 0.6 };
const JEDA_KLIK = 45; // ms; gulir cepat tidak jadi dengung

const pemutar: Partial<Record<Efek, AudioPlayer>> = {};
let modeSiap = false;
let klikTerakhir = 0;

function ambil(e: Efek) {
  if (!pemutar[e]) {
    const p = createAudioPlayer(SUMBER[e]);
    p.volume = VOLUME[e];
    pemutar[e] = p;
  }
  return pemutar[e]!;
}

export function bunyikan(e: Efek) {
  try {
    if (e === 'klik') {
      const n = Date.now();
      if (n - klikTerakhir < JEDA_KLIK) return;
      klikTerakhir = n;
    }
    if (!modeSiap && Platform.OS !== 'web') {
      modeSiap = true;
      setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => {});
    }
    const p = ambil(e);
    Promise.resolve(p.seekTo(0)).catch(() => {});
    p.play();
  } catch {
    // Suara hanya hiasan: gagal = diam.
  }
}

/** Hook: fungsi bunyi yang menghormati sakelar Efek suara. */
export function useBunyi() {
  const { efekSuara } = usePengaturan();
  return useCallback((e: Efek) => efekSuara && bunyikan(e), [efekSuara]);
}
