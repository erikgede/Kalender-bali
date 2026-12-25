import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useMasukLayar } from '@/gerak-layar';
import { usePapanKetik } from '@/papan-ketik';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonGaris, PATH } from './Ikon';
import { tr } from '@/bahasa';

/**
 * Bingkai layar fitur dari menu ☰ / tombol +: Kembali di kiri atas (selalu mundur satu langkah),
 * judul besar, isi bergulir, dan bilah Beranda di bawah.
 * `tepiHalus`: isi lewat di belakang bilah Beranda dan memudar di tepi atas & bawah, tanpa potongan lurus (seperti
 * panel Cari/Pengaturan/Tambah terhadap dock).
 */
export function LayarFitur({ judul, sub, children, tepiHalus }: { judul: string; sub?: string; children: ReactNode; tepiHalus?: boolean }) {
  const gaya = useGaya(buatGaya);
  const { w } = useTema();
  const [tinggiBawah, setTinggiBawah] = useState(0);
  const { top, bottom } = useSafeAreaInsets();
  const { kembali, keBeranda } = useKalender();
  const mendatar = useMendatar();
  const masuk = useMasukLayar('maju');
  // Papan ketik terbuka: isi diberi ruang setinggi papan ketik, jadi isian & tombol Simpan bisa digulir ke atasnya
  // (dulu di HP gulir mentok di balik papan ketik). Bilah Beranda di bawah ikut tertutup papan ketik.
  const papan = usePapanKetik();
  const geser = useGeserKembali(kembali);
  return (
    <Animated.View style={[gaya.akar, { paddingTop: top }, masuk]}>
      <Animated.View style={[gaya.akar, geser.gaya]} {...geser.handlers}>
      <Pressable
        onPress={kembali}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={tr('Kembali')}
        style={gaya.kembali}
      >
        <IkonGaris d={PATH.kembali} warna={w.amber} ukuran={22} />
        <Text style={gaya.kembaliTeks}>{tr('Kembali')}</Text>
      </Pressable>
      <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[gaya.isi, tepiHalus && { paddingTop: TEPI_ATAS, paddingBottom: 32 + tinggiBawah }, papan > 0 && Platform.OS !== 'ios' && { paddingBottom: 32 + papan }]}
        keyboardShouldPersistTaps="handled"
        // Ketuk di luar isian atau tarik isi ke bawah = papan ketik tertutup.
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        // iOS: isian yang disentuh otomatis digulir ke atas papan ketik.
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      >
        <Text style={gaya.judul} accessibilityRole="header">
          {tr(judul)}
        </Text>
        {sub ? <Text style={gaya.sub}>{tr(sub)}</Text> : null}
        {children}
      </ScrollView>
      {tepiHalus && <TepiPudar warna={w.bg} tinggi={TEPI_ATAS} />}
      </View>
      {tepiHalus && <TepiPudar warna={w.bg} tinggi={tinggiBawah + 28} bawah />}
      <View
        onLayout={tepiHalus ? (e) => setTinggiBawah(e.nativeEvent.layout.height) : undefined}
        style={[gaya.bawah, tepiHalus && gaya.bawahMelayang, { paddingBottom: Math.max(bottom, mendatar ? 4 : 10) }]}>
        <Pressable onPress={keBeranda} accessibilityRole="button" style={[gaya.beranda, mendatar && gaya.berandaMendatar]}>
          <IkonGaris d={PATH.rumah} warna={w.amber} ukuran={24} />
          <Text style={gaya.berandaTeks}>{tr('Beranda')}</Text>
        </Pressable>
      </View>
      </Animated.View>
    </Animated.View>
  );
}

/** Tinggi pudaran di bawah tombol Kembali; isi mulai setelahnya sehingga judul tidak ikut pudar saat belum digulir. */
const TEPI_ATAS = 16;

/** Pudaran dari warna latar ke bening di tepi atas atau bawah isi. Tidak menangkap sentuhan. */
function TepiPudar({ warna, tinggi, bawah }: { warna: string; tinggi: number; bawah?: boolean }) {
  const id = bawah ? 'pudar-bawah' : 'pudar-atas';
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, height: tinggi }, bawah ? { bottom: 0 } : { top: 0 }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1={bawah ? '1' : '0'} x2="0" y2={bawah ? '0' : '1'}>
            <Stop offset="0" stopColor={warna} stopOpacity={1} />
            <Stop offset="0.35" stopColor={warna} stopOpacity={bawah ? 0.9 : 0.65} />
            <Stop offset="1" stopColor={warna} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Lebar area tepi kiri tempat geser kembali boleh dimulai (seperti app iOS). */
const TEPI = 28;

/**
 * Geser dari tepi kiri ke kanan = Kembali (sama dengan tombol Kembali kiri atas).
 * Layar mengikuti jari; dilepas lewat 30% lebar (atau dilempar cepat) = kembali, kurang = memantul balik.
 * iOS asli sudah punya gestur ini dari Stack, jadi hanya untuk Android dan web.
 * Ketukan di tepi (mis. tombol Kembali) tidak terganggu karena gestur baru diambil saat jari bergeser.
 */
function useGeserKembali(kembali: () => void) {
  const { gerak } = useTema();
  const { width } = useWindowDimensions();
  const x = useRef(new Animated.Value(0)).current;
  const lebar = useRef(width);
  lebar.current = width;
  const aktif = Platform.OS !== 'ios';
  const handlers = useMemo(() => {
    if (!aktif) return {};
    const balik = () => Animated.spring(x, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        g.moveX - g.dx <= TEPI && g.dx > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => x.setValue(Math.max(0, g.dx)),
      onPanResponderRelease: (_, g) => {
        if (g.dx > lebar.current * 0.3 || (g.vx > 0.5 && g.dx > 40)) {
          if (!gerak) {
            x.setValue(0);
            kembali();
            return;
          }
          Animated.timing(x, {
            toValue: lebar.current,
            duration: 180,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }).start(() => {
            kembali();
            // Bila layar ini tetap terpasang (mis. tidak bisa mundur), kembalikan posisinya.
            setTimeout(() => x.setValue(0), 400);
          });
        } else balik();
      },
      onPanResponderTerminate: balik,
    }).panHandlers;
  }, [aktif, gerak, kembali, x]);
  return {
    handlers,
    gaya: { opacity: x.interpolate({ inputRange: [0, width], outputRange: [1, 0.55], extrapolate: 'clamp' }), transform: [{ translateX: x }] },
  };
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
    bawahMelayang: { position: 'absolute', left: 0, right: 0, bottom: 0 },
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
    berandaMendatar: { gap: 1, paddingVertical: 4 },
    berandaTeks: { color: w.amber, fontSize: t.fs(12), fontWeight: '500' },
  });
};
