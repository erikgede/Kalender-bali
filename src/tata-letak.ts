import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePapanKetikWeb } from '@/papan-ketik-web';
import { BIDANG } from '@/tema';

/** Tinggi dock di kolom kanan saat mendatar (tanpa area aman bawah). */
export const TINGGI_DOCK_MENDATAR = 60;
/** Ruang di bawah bidang ring untuk label "Wuku ..." di 10 ring. */
export const RUANG_WUKU = 30;

/**
 * Mendatar = layar lebih lebar dari tingginya (HP dimiringkan, tablet mendatar, jendela web lebar).
 * Ring (atau grid mode bulan) di kolom kiri setinggi layar; bilah atas, kartu rahinan dan dock di kolom kanan.
 * Papan ketik yang terbuka (web) tidak dihitung, supaya tata letak tidak berganti saat mengetik.
 * Demo GitHub Pages memakai aturan yang sama (docs/fit.js).
 */
export function useTataLetak() {
  const { width, height } = useWindowDimensions();
  const sisi = useSafeAreaInsets();
  const papan = usePapanKetikWeb();
  const tinggi = height + papan;
  const mendatar = width > tinggi * 1.15;
  // Lebar kolom kiri: ring setinggi layar yang terlihat, paling lebar 58% layar.
  const ruangTinggi = tinggi - sisi.top - sisi.bottom - 16 - RUANG_WUKU;
  const lebarRing = Math.max(160, Math.min(width * 0.58 - 16, (ruangTinggi * BIDANG.lebar) / BIDANG.tinggi));
  const kiri = mendatar ? Math.round(lebarRing + 16 + sisi.left) : 0;
  return { mendatar, kiri, lebarRing };
}

/** true bila tata letak dua kolom (mendatar) dipakai. */
export function useMendatar() {
  return useTataLetak().mendatar;
}
