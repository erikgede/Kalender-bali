import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useTema } from '@/tema';

/**
 * Logo Bli Bali (gambar putih) yang selalu diwarnai lewat prop tintColor: emas #C5A15B di semua tema.
 * Dulu tintColor hanya diberi di tema terang (lewat style); di iPhone warna itu tidak terpasang saat tema berganti,
 * jadi logo tetap putih. `key` per tema memaksa gambar dibuat ulang saat tema berganti.
 */
export function LogoBliBali({ style, label }: { style: StyleProp<ImageStyle>; label?: string }) {
  const { w } = useTema();
  const warna = w.emas; // keputusan pemilik 18 Des: logo emas #C5A15B di semua mode
  return (
    <Image
      key={warna}
      source={require('@/assets/logo.png')}
      style={[style, { tintColor: warna }]}
      tintColor={warna}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
      accessibilityLabel={label}
    />
  );
}
