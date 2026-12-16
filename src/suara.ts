import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect } from 'react';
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

/**
 * Tiap efek punya beberapa pemutar yang dipakai bergiliran. Dulu satu pemutar di-`seekTo(0)` lalu langsung
 * `play()`: seek belum selesai sehingga pemutar yang sudah di ujung berkas tidak berbunyi (genta "kadang hilang",
 * klik roller yang berputar sendiri diam). Sekarang yang dipakai selalu pemutar yang sudah kembali ke awal.
 */
const JUMLAH: Record<Efek, number> = { klik: 3, selesai: 2 };
const pemutar: Partial<Record<Efek, AudioPlayer[]>> = {};
const giliran: Record<Efek, number> = { klik: 0, selesai: 0 };
let modeSiap = false;
let klikTerakhir = 0;

function daftar(e: Efek) {
  if (!pemutar[e]) {
    pemutar[e] = Array.from({ length: JUMLAH[e] }, () => {
      const p = createAudioPlayer(SUMBER[e]);
      p.volume = VOLUME[e];
      return p;
    });
  }
  return pemutar[e]!;
}

/** Muat berkas suara lebih awal, supaya bunyi pertama tidak hilang karena berkas belum siap. */
export function siapkanSuara() {
  try {
    daftar('klik');
    daftar('selesai');
  } catch {
    // diam
  }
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
    const ps = daftar(e);
    const i = giliran[e];
    giliran[e] = (i + 1) % ps.length;
    const p = ps[i];
    // Pemutar di awal (belum pernah diputar / sudah dikembalikan): langsung bunyi.
    // Selain itu tunggu seek selesai dulu.
    if (p.currentTime < 0.01 && !p.playing) p.play();
    else
      Promise.resolve(p.seekTo(0))
        .then(() => p.play())
        .catch(() => {});
    // Setelah selesai, kembalikan ke awal untuk giliran berikutnya.
    const lama = e === 'klik' ? 120 : 900;
    setTimeout(() => {
      try {
        p.pause();
        Promise.resolve(p.seekTo(0)).catch(() => {});
      } catch {
        // diam
      }
    }, lama);
  } catch {
    // Suara hanya hiasan: gagal = diam.
  }
}

/** Hook: fungsi bunyi yang menghormati sakelar Efek suara. */
export function useBunyi() {
  const { efekSuara } = usePengaturan();
  useEffect(() => {
    if (efekSuara) siapkanSuara();
  }, [efekSuara]);
  return useCallback((e: Efek) => efekSuara && bunyikan(e), [efekSuara]);
}
