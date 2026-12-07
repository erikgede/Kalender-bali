/** Warna tema gelap, sama dengan demo (docs/Main.dc.html). Tema terang menyusul. */
export const warna = {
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
} as const;

/** Semua layar beranda digambar pada bidang 390 x 430 lalu diskalakan ke lebar layar. */
export const BIDANG = { lebar: 390, tinggi: 430, cx: 195, cy: 215 } as const;
