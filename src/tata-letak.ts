import { useWindowDimensions } from 'react-native';
import { usePapanKetikWeb } from '@/papan-ketik-web';

/**
 * true bila HP dalam posisi horizontal (lebar > tinggi dan tingginya pendek).
 * Tablet/desktop yang lebar tetapi tinggi tetap memakai tata letak tegak.
 * Papan ketik yang terbuka (web) tidak dihitung, supaya tata letak tidak berganti saat mengetik.
 */
export function useMendatar() {
  const { width, height } = useWindowDimensions();
  const papan = usePapanKetikWeb();
  const tinggi = height + papan;
  return width > tinggi && tinggi < 560;
}
