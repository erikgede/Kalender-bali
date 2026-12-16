import type { Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonGaris, PATH } from './Ikon';
import { tr } from '@/bahasa';
import { MONETISASI_AKTIF } from '@/monetisasi/atur';
import { VERSI } from '@/versi';

type Item = { judul: string; sub: string; ikon: string; warna?: 'merah' | 'kuning' | 'biru' | 'amber'; ke: Href };
const KELOMPOK: { judul: string; item: Item[] }[] = [
  {
    judul: 'Kalender',
    item: [
      { judul: 'Rahinan setahun', sub: 'Bisa disaring per jenis', ikon: PATH.lonceng, ke: '/fitur/rahinan' },
      { judul: 'Purnama dan Tilem', sub: 'Daftar setahun per sasih', ikon: PATH.bulan, ke: '/fitur/purnama' },
      { judul: 'Hari libur nasional', sub: 'Libur dan cuti bersama', ikon: PATH.kalender, warna: 'merah', ke: '/fitur/libur' },
    ],
  },
  {
    judul: 'Milik saya',
    item: [
      { judul: 'Otonan dan odalan saya', sub: 'Yang disimpan lewat tombol +', ikon: PATH.kue, warna: 'merah', ke: '/fitur/saya' },
    ],
  },
  {
    judul: 'Panduan',
    item: [
      {
        judul: 'Panduan wewaran',
        sub: 'Arti wara, wuku, dan cara membaca ring',
        ikon: PATH.buku,
        warna: 'kuning',
        ke: '/fitur/panduan',
      },
      {
        judul: 'Kamus rahinan',
        sub: 'Arti singkat rahinan, A–Z',
        ikon: PATH.buku,
        warna: 'kuning',
        ke: '/fitur/kamus',
      },
      {
        judul: 'Cara pakai',
        sub: 'Geser, tombol, dan mode tampilan',
        ikon: PATH.tanya,
        warna: 'kuning',
        ke: '/fitur/cara-pakai',
      },
    ],
  },
  {
    judul: 'Info',
    item: [
      {
        judul: 'Saran & Laporan',
        sub: 'Usulkan fitur, laporkan tanggal keliru',
        ikon: PATH.pesan,
        warna: 'biru',
        ke: '/fitur/saran',
      },
      ...(MONETISASI_AKTIF
        ? [{ judul: 'Bebas iklan', sub: 'Beli sekali atau langganan', ikon: PATH.hati, warna: 'amber' as const, ke: '/fitur/premium' as Href }]
        : []),
      { judul: 'Dukung Bli Bali', sub: 'Bantu pengembangan, sukarela', ikon: PATH.hati, warna: 'amber', ke: '/fitur/dukung' },
      { judul: 'Tentang aplikasi', sub: 'Kontak dan beri nilai', ikon: PATH.info, warna: 'biru', ke: '/fitur/tentang' },
    ],
  },
];

const LEBAR_LACI = 320;

/** Menu ☰: laci dari kiri, berkelompok (keputusan pemilik 7 Des). */
export function MenuSamping() {
  const { setMenu, bukaFitur } = useKalender();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const { top, bottom } = useSafeAreaInsets();
  const x = useRef(new Animated.Value(t.gerak ? 0 : 1)).current;
  useEffect(() => {
    if (t.gerak)
      Animated.timing(x, { toValue: 1, duration: 240, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [t.gerak, x]);
  // Geser ke kiri menutup menu; laci mengikuti jari. Di web klik bisa ikut terpicu sesudah geser: abaikan sesaat.
  const terakhirGeser = useRef(0);
  const tutupGeser = useCallback(() => {
    Animated.timing(x, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() =>
      setMenu(false),
    );
  }, [x, setMenu]);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => g.dx < -10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(1, 1 + g.dx / LEBAR_LACI))),
        onPanResponderRelease: (_, g) => {
          terakhirGeser.current = Date.now();
          if (g.dx < -60 || g.vx < -0.5) tutupGeser();
          else Animated.spring(x, { toValue: 1, useNativeDriver: true, bounciness: 0 }).start();
        },
        onPanResponderTerminate: () => Animated.spring(x, { toValue: 1, useNativeDriver: true, bounciness: 0 }).start(),
      }),
    [x, tutupGeser],
  );
  const warnaIkon = { merah: '#FF453A', kuning: w.kuning, biru: '#9AA6C4', amber: w.amber };

  return (
    <View style={StyleSheet.absoluteFill} {...pan.panHandlers}>
      <Animated.View style={[StyleSheet.absoluteFill, gaya.redup, { opacity: x }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(false)} accessibilityLabel={tr('Tutup menu')} />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          gaya.laci,
          {
            paddingTop: top,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-LEBAR_LACI - 16, 0] }) }],
          },
        ]}
      >
        <View style={gaya.kepala}>
          <Image
            source={require('@/assets/logo.png')}
            style={[gaya.logo, w.logoTerbalik && { tintColor: '#1C1C1E' }]}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }}>
            <Text style={gaya.nama}>Bli Bali</Text>
            <Text style={gaya.sub}>Kalender Bali</Text>
          </View>
          <Pressable onPress={() => setMenu(false)} hitSlop={10} accessibilityLabel={tr('Tutup menu')} accessibilityRole="button">
            <IkonGaris d={PATH.silang} warna={w.abu} ukuran={22} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: bottom + 16 }}>
          {KELOMPOK.map((k) => (
            <View key={k.judul}>
              <Text style={gaya.judulKelompok}>{tr(k.judul).toUpperCase()}</Text>
              {k.item.map((it) => (
                <Pressable
                  key={it.judul}
                  onPress={() => Date.now() - terakhirGeser.current > 350 && bukaFitur(it.ke, 'menu')}
                  accessibilityRole="link"
                  style={({ pressed }) => [gaya.item, pressed && { opacity: 0.6 }]}
                >
                  <View style={gaya.kotakIkon}>
                    <IkonGaris d={it.ikon} warna={it.warna ? warnaIkon[it.warna] : w.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={gaya.itemJudul}>{tr(it.judul)}</Text>
                    <Text style={gaya.sub}>{tr(it.sub)}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
          <Text style={gaya.versi}>
            {tr('Versi')} {VERSI}{process.env.EXPO_PUBLIC_BUILD ? ` · build ${process.env.EXPO_PUBLIC_BUILD}` : ''}
          </Text>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    redup: { backgroundColor: 'rgba(0,0,0,0.55)' },
    laci: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: '78%',
      maxWidth: 320,
      backgroundColor: w.kartu,
      borderTopRightRadius: 24,
      borderBottomRightRadius: 24,
    },
    kepala: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      paddingVertical: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: w.garis3,
    },
    logo: { width: 40, height: 36 },
    nama: { color: w.fg, fontSize: t.fs(17), fontWeight: '700' },
    sub: { color: w.abu, fontSize: t.fs(12.5) },
    judulKelompok: { color: w.abu, fontSize: t.fs(12), letterSpacing: 0.6, marginTop: 16, marginBottom: 4, marginLeft: 18 },
    item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 7, minHeight: 52 },
    kotakIkon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: w.garis2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemJudul: { color: w.fg, fontSize: t.fs(15), fontWeight: '600' },
    versi: { color: w.abuGelap, fontSize: t.fs(12), marginTop: 24, marginLeft: 18 },
  });
};
