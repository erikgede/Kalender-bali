import { useWindowDimensions } from 'react-native';

/**
 * true bila HP dalam posisi horizontal (lebar > tinggi dan tingginya pendek).
 * Tablet/desktop yang lebar tetapi tinggi tetap memakai tata letak tegak.
 */
export function useMendatar() {
  const { width, height } = useWindowDimensions();
  return width > height && height < 560;
}
