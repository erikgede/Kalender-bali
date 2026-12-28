import { useMemo } from 'react';
import { usePengaturan } from '@/state/pengaturan';

export interface Palet {
  bg: string;
  fg: string;
  fg2: string;
  abu: string;
  abuGelap: string;
  kartu: string;
  garis: string;
  garis2: string;
  garis3: string;
  ringPutih: string;
  /** Warna teks di ring tengah (putih di gelap, hitam di terang). */
  teksRingTengah: string;
  kuning: string;
  merah: string;
  tilem: string;
  minggu: string;
  amber: string;
  /** Teks & ikon kecil beraksen: kuning di gelap, hitam di terang (kuning di ivory hanya 1,9:1, tidak terbaca). */
  aksenTeks: string;
  /** Emas logo #C5A15B, sama di semua mode. */
  emas: string;
  purnama: string;
  gelapTeks: string;
  /** Warna teks/garis label 10 ring (hitam di tema terang supaya terbaca). */
  label10: string | null;
  dock: string;
  logoTerbalik: boolean;
}

/**
 * Palet final pemilik (18 Des 2026): hitam #000000, ivory #F5F1E8, merah #A92732, kuning #D1AF38, emas #C5A15B.
 * Gelap = latar hitam, ring kuning/putih/merah. Terang = latar ivory, ring kuning/hitam/merah.
 * Emas hanya untuk logo (semua mode). `amber` = aksen interaktif (tab aktif, tombol teks, chip): kuning di gelap,
 * juga kuning di terang (18 Des, pemilik: emas/kuning tua hanya logo). Putih = ivory; putih murni hanya Purnama.
 * Purnama: putih di latar gelap, kuning di latar terang (19 Des).
 */
export const GELAP: Palet = {
  bg: '#000000',
  fg: '#F5F1E8',
  fg2: '#D2CCBF',
  abu: '#8C877B',
  abuGelap: '#5F5B52',
  kartu: '#151515',
  garis: '#1F1F1F',
  garis2: '#2A2A2A',
  garis3: '#3A3A3A',
  ringPutih: '#F5F1E8',
  teksRingTengah: '#000000',
  kuning: '#D1AF38',
  merah: '#A92732',
  tilem: '#A92732',
  // Teks merah (Minggu, libur, Hapus, isian salah). 28 Des (pemilik memilih "merah tengah"): #A92732 di latar hitam
  // hanya 3,0:1; #D0404C 4,5:1. Ring, titik, ikon & label berisi tetap merah palet.
  minggu: '#D0404C',
  amber: '#D1AF38',
  aksenTeks: '#D1AF38',
  emas: '#C5A15B',
  purnama: '#FFFFFF',
  gelapTeks: '#000000',
  label10: null,
  dock: '#0B0B0B',
  logoTerbalik: false,
};

export const TERANG: Palet = {
  ...GELAP,
  bg: '#F5F1E8',
  fg: '#000000',
  fg2: '#2B2925',
  abu: '#6E685C',
  abuGelap: '#8C877B',
  kartu: '#EBE5D7',
  garis: '#DDD6C6',
  garis2: '#DDD6C6',
  garis3: '#C9C1AF',
  ringPutih: '#000000',
  teksRingTengah: '#F5F1E8',
  minggu: '#A92732',
  amber: '#D1AF38',
  aksenTeks: '#000000',
  // 19 Des (saran penguji, pemilik): Purnama putih tak terlihat di latar ivory -> kuning di tema terang.
  purnama: '#D1AF38',
  label10: '#000000',
  dock: '#EFE9DC',
  logoTerbalik: true,
};

/** Untuk kode lama/non-React. Komponen sebaiknya memakai useTema(). */
export const warna = GELAP;

/** Semua layar beranda digambar pada bidang 390 x 430 lalu diskalakan ke lebar layar. */
export const BIDANG = { lebar: 390, tinggi: 430, cx: 195, cy: 215 } as const;

export interface Tema {
  w: Palet;
  terang: boolean;
  /** Skala ukuran huruf: A = 1, A+ = 1,15, A++ = 1,3. */
  fs: (px: number) => number;
  /** Animasi aktif (pengaturan + kurangi gerak sistem). */
  gerak: boolean;
}

export function useTema(): Tema {
  const { tema, huruf, animasi, kurangiGerak } = usePengaturan();
  return useMemo(() => {
    const k = huruf === 'A++' ? 1.3 : huruf === 'A+' ? 1.15 : 1;
    return {
      w: tema === 'Terang' ? TERANG : GELAP,
      terang: tema === 'Terang',
      fs: (px: number) => Math.round(px * k * 10) / 10,
      gerak: animasi && !kurangiGerak,
    };
  }, [tema, huruf, animasi, kurangiGerak]);
}

/** Gaya yang dihitung ulang hanya saat tema/huruf berubah. */
export function useGaya<T>(buat: (t: Tema) => T): T {
  const t = useTema();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => buat(t), [t]);
}
