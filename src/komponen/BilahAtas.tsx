import { Image, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { IkonMenu, IkonTambah } from './Ikon';

export const TINGGI_ATAS = 64;

/** Bilah atas beranda & mode bulan: menu ☰ kiri, logo tengah (membuka Tentang), tombol + kanan. */
export function BilahAtas() {
  const { setMenu, setTambah, setPanel } = useKalender();
  const { w } = useTema();
  return (
    <View style={gaya.atas}>
      <Pressable
        accessibilityLabel="Menu"
        accessibilityRole="button"
        onPress={() => {
          setPanel(null);
          setMenu(true);
        }}
        style={gaya.tombol}
      >
        <IkonMenu warna={w.fg} />
      </Pressable>
      <Pressable accessibilityLabel="Tentang aplikasi Bli Bali" accessibilityRole="link" onPress={() => router.push('/fitur/tentang')}>
        <Image
          source={require('@/assets/logo.png')}
          style={[gaya.logo, w.logoTerbalik && { tintColor: '#1C1C1E' }]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </Pressable>
      <Pressable
        accessibilityLabel="Tambah"
        accessibilityRole="button"
        onPress={() => {
          setPanel(null);
          setTambah(true);
        }}
        style={gaya.tombol}
      >
        <IkonTambah warna={w.fg} />
      </Pressable>
    </View>
  );
}

const gaya = StyleSheet.create({
  atas: {
    height: TINGGI_ATAS,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tombol: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 62, height: 55 },
});
