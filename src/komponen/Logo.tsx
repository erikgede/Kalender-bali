import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useTema } from '@/tema';

/**
 * Logo Bli Bali (gambar putih) yang selalu diwarnai lewat prop tintColor: putih di tema gelap, hitam di tema terang.
 * Dulu tintColor hanya diberi di tema terang (lewat style); di iPhone warna itu tidak terpasang saat tema berganti,
 * jadi logo tetap putih. `key` per tema memaksa gambar dibuat ulang saat tema berganti.
 */
export function LogoBliBali({ style, label }: { style: StyleProp<ImageStyle>; label?: string }) {
  const { w } = useTema();
  const warna = w.logoTerbalik ? '#1C1C1E' : '#FFFFFF';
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
