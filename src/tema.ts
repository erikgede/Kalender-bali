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
  kuning: string;
  merah: string;
  tilem: string;
  minggu: string;
  amber: string;
  purnama: string;
  gelapTeks: string;
  /** Warna teks/garis label 10 ring (hitam di tema terang supaya terbaca). */
  label10: string | null;
  dock: string;
  logoTerbalik: boolean;
}

/** Warna tema, sama dengan demo (docs/Main.dc.html). */
export const GELAP: Palet = {
  bg: '#000000',
  fg: '#F2F2F2',
  fg2: '#C7C7CC',
  abu: '#8E8E93',
  abuGelap: '#636366',
  kartu: '#1C1C1E',
  garis: '#1F1F1F',
  garis2: '#2C2C2E',
  garis3: '#3A3A3C',
  ringPutih: '#F2F2F2',
  kuning: '#E8F500',
  merah: '#F0193A',
  tilem: '#FF453A',
  minggu: '#FF6B60',
  amber: '#F5B83D',
  purnama: '#FFFFFF',
  gelapTeks: '#141414',
  label10: null,
  dock: '#0B0B0C',
  logoTerbalik: false,
};

export const TERANG: Palet = {
  ...GELAP,
  bg: '#FFFFFF',
  fg: '#1C1C1E',
  fg2: '#3C3C43',
  abu: '#6C6C70',
  abuGelap: '#8E8E93',
  kartu: '#F2F2F7',
  garis: '#E5E5EA',
  garis2: '#E5E5EA',
  garis3: '#C7C7CC',
  ringPutih: '#D1D1D6',
  kuning: '#D4C600',
  minggu: '#E0352B',
  amber: '#C98A00',
  purnama: '#C7C7CC',
  label10: '#000000',
  dock: '#F7F7F9',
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
