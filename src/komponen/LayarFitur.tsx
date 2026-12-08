import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonGaris, PATH } from './Ikon';

export function kembali() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Bingkai layar fitur dari menu ☰ / tombol +: Kembali di kiri atas (selalu mundur satu langkah),
 * judul besar, isi bergulir, dan bilah Beranda di bawah.
 */
export function LayarFitur({ judul, sub, children }: { judul: string; sub?: string; children: ReactNode }) {
  const gaya = useGaya(buatGaya);
  const { w } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const { setGeser, setPanel } = useKalender();
  const mendatar = useMendatar();
  return (
    <View style={[gaya.akar, { paddingTop: top }]}>
      <Pressable onPress={kembali} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kembali" style={gaya.kembali}>
        <IkonGaris d={PATH.kembali} warna={w.amber} ukuran={22} />
        <Text style={gaya.kembaliTeks}>Kembali</Text>
      </Pressable>
      <ScrollView contentContainerStyle={gaya.isi} keyboardShouldPersistTaps="handled">
        <Text style={gaya.judul} accessibilityRole="header">
          {judul}
        </Text>
        {sub ? <Text style={gaya.sub}>{sub}</Text> : null}
        {children}
      </ScrollView>
      <View style={[gaya.bawah, { paddingBottom: Math.max(bottom, mendatar ? 4 : 10) }]}>
        <Pressable
          onPress={() => {
            setGeser(0);
            setPanel(null);
            router.dismissTo('/');
          }}
          accessibilityRole="button"
          style={[gaya.beranda, mendatar && gaya.berandaMendatar]}
        >
          <IkonGaris d={PATH.rumah} warna={w.amber} ukuran={24} />
          <Text style={gaya.berandaTeks}>Beranda</Text>
        </Pressable>
      </View>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    kembali: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 8, height: 44, alignSelf: 'flex-start' },
    kembaliTeks: { color: w.amber, fontSize: t.fs(16) },
    isi: { paddingHorizontal: 16, paddingBottom: 32, width: '100%', maxWidth: 720, alignSelf: 'center' },
    judul: { color: w.fg, fontSize: t.fs(28), fontWeight: '700', marginTop: 4 },
    sub: { color: w.abu, fontSize: t.fs(13.5), marginTop: 2, marginBottom: 6 },
    bawah: { paddingHorizontal: 10, paddingTop: 4 },
    beranda: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      borderRadius: 30,
      borderWidth: 1,
      borderColor: w.garis2,
      backgroundColor: w.dock,
      alignItems: 'center',
      paddingVertical: 10,
      gap: 2,
    },
    berandaMendatar: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: 6 },
    berandaTeks: { color: w.amber, fontSize: t.fs(12), fontWeight: '500' },
  });
};
