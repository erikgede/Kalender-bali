import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { IkonMenu, IkonTambah } from './Ikon';
import { tr } from '@/bahasa';

export const TINGGI_ATAS = 64;

/** Bilah atas beranda & mode bulan: menu ☰ kiri, logo tengah (membuka Tentang), tombol + kanan. */
export function BilahAtas() {
  const { setMenu, tambah, setTambah, setPanel, bukaFitur } = useKalender();
  const { w } = useTema();
  return (
    <View style={gaya.atas}>
      <Pressable
        accessibilityLabel={tr('Menu')}
        accessibilityRole="button"
        onPress={() => {
          setPanel(null);
          setMenu(true);
        }}
        style={gaya.tombol}
      >
        <IkonMenu warna={w.fg} />
      </Pressable>
      <Pressable
        accessibilityLabel={tr('Tentang aplikasi Bli Bali')}
        accessibilityRole="link"
        onPress={() => bukaFitur('/fitur/tentang', null)}
      >
        <Image
          source={require('@/assets/logo.png')}
          style={[gaya.logo, w.logoTerbalik && { tintColor: '#1C1C1E' }]}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </Pressable>
      <Pressable
        accessibilityLabel={tr('Tambah')}
        accessibilityRole="button"
        onPress={() => {
          setPanel(null);
          setTambah(!tambah);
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
  logo: { width: 60, height: 55 },
});
