import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { usePantulKenop } from './ui';
import { IkonBulan, IkonCari, IkonHariIni, IkonPengaturan } from './Ikon';
import { tr } from '@/bahasa';

type Kunci = 'kal' | 'cari' | 'atur';
const TAB: { k: Kunci; label: string }[] = [
  { k: 'cari', label: 'Cari' },
  { k: 'kal', label: 'Kalender' },
  { k: 'atur', label: 'Pengaturan' },
];

/**
 * Dock 3 tab tetap: Cari (kiri), Kalender (tengah), Pengaturan (kanan). Tab aktif menyala kuning tanpa garis bawah.
 * Kalender: dari layar/panel lain = pulang ke mode kalender terakhir (ring atau bulan);
 * sudah di kalender = ganti ring <-> bulan; tanggal pilihan tetap (ke hari ini lewat simbol ↩ di bawah tombol +).
 * Tab Kalender berbentuk sakelar (sama dengan Saklar di Pengaturan, 20 Des): kenop kiri = Ring, kanan = mode bulan,
 * ikon di dalam kenop, label berganti "Ring" / "Kalender". Jalur kuning (Ring) atau ivory/hitam (Kalender);
 * abu-abu saat Cari/Pengaturan terbuka.
 * Cari & Pengaturan membuka panel mengambang di atas dock (ketuk lagi untuk menutup).
 */
export function Dock() {
  const path = usePathname();
  const { ring, panel, setPanel, menu, setMenu, tambah, setTambah } = useKalender();
  const bawah = useSafeAreaInsets().bottom;
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const mendatar = useMendatar();

  // Mode kalender terakhir yang dibuka, supaya tab Kalender pulang ke sana.
  const modeKal = useRef<'ring' | 'bulan'>('ring');
  if (path === '/') modeKal.current = 'ring';
  else if (path === '/bulan') modeKal.current = 'bulan';
  const ikonBulan = modeKal.current === 'bulan';

  const aktifKunci: Kunci = panel === 'cari' ? 'cari' : panel === 'atur' ? 'atur' : 'kal';

  // Ketukan tab Kalender: getar ringan + kenop sakelar memantul.
  const { pantul, picu } = usePantulKenop();

  const tekan = (k: Kunci) => {
    if (k === 'kal') picu();
    setMenu(false);
    setTambah(false);
    if (k === 'cari' || k === 'atur') {
      setPanel(panel === k ? null : k);
      return;
    }
    const adaPanel = panel !== null;
    setPanel(null);
    const diKalender = path === '/' || path === '/bulan';
    if (!diKalender) {
      // Dari layar lain: pulang ke mode terakhir.
      // Tanggal pilihan dipertahankan; kembali ke hari ini lewat simbol ↩ di bawah tombol +.
      router.navigate(modeKal.current === 'bulan' ? '/bulan' : '/');
      return;
    }
    if (adaPanel) return; // panel Cari/Pengaturan cukup ditutup
    if (path === '/') {
      // Ring ke mode bulan membuka bulan dari tanggal yang sedang dilihat (bukan reset ke hari ini).
      router.navigate('/bulan');
      return;
    }
    // Dari mode bulan: ring membuka tanggal yang sedang dipilih di bulan (bukan kembali ke hari ini).
    router.navigate('/');
  };

  // Kenop sakelar bisa digeser jari: ke kanan = mode bulan, ke kiri = mode ring. Kenop ikut jari selama digeser.
  const geser = useRef(new Animated.Value(0)).current;
  const keMode = (m: 'ring' | 'bulan') => {
    picu();
    setMenu(false);
    setTambah(false);
    setPanel(null);
    router.navigate(m === 'bulan' ? '/bulan' : '/');
  };
  const keModeRef = useRef(keMode);
  keModeRef.current = keMode;
  const lepas = () =>
    Animated.spring(geser, {
      toValue: 0,
      friction: 6,
      useNativeDriver: false,
    }).start();
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => geser.setValue(Math.max(-20, Math.min(20, g.dx))),
      onPanResponderRelease: (_, g) => {
        geser.setValue(0);
        if (g.dx > 10) keModeRef.current('bulan');
        else if (g.dx < -10) keModeRef.current('ring');
      },
      onPanResponderTerminate: lepas,
    }),
  ).current;

  return (
    <View style={[gaya.luar, { paddingBottom: Math.max(bawah, mendatar ? 4 : 10) }]}>
      <View style={[gaya.dock, mendatar && gaya.dockMendatar]} accessibilityRole="tablist">
        {TAB.map((tab) => {
          const aktif = aktifKunci === tab.k;
          // Label mode Kalender (sakelar di kanan) memakai warna teks biasa, bukan kuning.
          const c = aktif && !(tab.k === 'kal' && ikonBulan) ? w.amber : w.fg;
          return (
            <View key={tab.k} style={gaya.selTab} {...(tab.k === 'kal' ? pan.panHandlers : {})}>
              <Pressable
                onPress={() => tekan(tab.k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: aktif }}
                accessibilityLabel={
                  tab.k === 'kal'
                    ? ikonBulan
                      ? tr('Kalender, mode bulan')
                      : tr('Kalender, mode {n} ring', { n: ring })
                    : tr(tab.label)
                }
                style={({ pressed }) => [gaya.tab, mendatar && gaya.tabMendatar, pressed && { opacity: 0.6 }]}
                hitSlop={4}
              >
                {tab.k === 'kal' && (
                  <SakelarKalender bulan={ikonBulan} aktif={aktif} pantul={pantul} geser={geser} kecil={mendatar} />
                )}
                {tab.k === 'cari' && <IkonCari warna={c} />}
                {tab.k === 'atur' && <IkonPengaturan warna={c} />}
                <Text
                  style={[
                    gaya.label,
                    mendatar && gaya.labelMendatar,
                    { color: t.terang && aktif ? w.fg : c },
                    aktif && t.terang && { fontWeight: '700' },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {tab.k === 'kal' ? tr(ikonBulan ? 'Kalender' : 'Ring') : tr(tab.label)}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Sakelar Ring <-> Kalender di tengah dock; ukuran & gerak sama dengan Saklar di Pengaturan. */
function SakelarKalender({
  bulan,
  aktif,
  pantul,
  geser,
  kecil,
}: {
  bulan: boolean;
  aktif: boolean;
  pantul: Animated.Value;
  /** Jarak geser jari (px, -20..20) selama kenop diseret. */
  geser: Animated.Value;
  /** Mendatar: dock lebih rapat, sakelar diperkecil supaya tidak menyentuh tepi dock. */
  kecil: boolean;
}) {
  const t = useTema();
  const w = t.w;
  const x = useRef(new Animated.Value(bulan ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, {
      toValue: bulan ? 1 : 0,
      duration: t.gerak ? 160 : 0,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [bulan, t.gerak, x]);
  const ivory = '#F5F1E8';
  // Mode Kalender: jalur ivory + kenop hitam di tema gelap, jalur hitam + kenop ivory di tema terang.
  const jalurKal = t.terang ? '#000000' : ivory;
  const kenopKal = t.terang ? ivory : '#000000';
  const jalur = aktif ? x.interpolate({ inputRange: [0, 1], outputRange: [w.amber, jalurKal] }) : w.garis3;
  const kenop = aktif ? x.interpolate({ inputRange: [0, 1], outputRange: [ivory, kenopKal] }) : ivory;
  const ikon = !aktif ? w.abuGelap : bulan ? (t.terang ? '#000000' : ivory) : '#000000';
  return (
    <Animated.View style={[gayaSakelar.jalur, kecil && gayaSakelar.kecil, { backgroundColor: jalur }]}>
      <Animated.View
        style={[
          gayaSakelar.kenop,
          {
            backgroundColor: kenop,
            transform: [
              {
                translateX: Animated.add(
                  x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }),
                  geser,
                ).interpolate({
                  inputRange: [0, 20],
                  outputRange: [0, 20],
                  extrapolate: 'clamp',
                }),
              },
              { scale: pantul },
            ],
          },
        ]}
      >
        {bulan ? <IkonBulan warna={ikon} ukuran={15} /> : <IkonHariIni warna={ikon} ukuran={16} sepuluh={false} />}
      </Animated.View>
    </Animated.View>
  );
}

const gayaSakelar = StyleSheet.create({
  // 31 px (ikon tab lain 24 px): margin negatif supaya label sejajar dengan Cari & Pengaturan.
  jalur: {
    width: 51,
    height: 31,
    borderRadius: 16,
    padding: 2,
    marginTop: -4,
    marginBottom: -3,
  },
  kecil: { marginTop: -5, marginBottom: -4, transform: [{ scale: 0.8 }] },
  kenop: {
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    luar: {
      backgroundColor: 'transparent',
      paddingHorizontal: 10,
      paddingTop: 4,
    },
    dock: {
      flexDirection: 'row',
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      borderRadius: 30,
      borderWidth: 1,
      borderColor: w.garis2,
      backgroundColor: w.dock,
      paddingVertical: 8,
    },
    selTab: { flex: 1 },
    tab: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
      paddingVertical: 6,
      minHeight: 48,
    },
    dockMendatar: { paddingVertical: 2 },
    // Mendatar: label tetap di bawah ikon seperti tegak (dulu di samping ikon dan bisa keluar dari dock), lebih rapat.
    tabMendatar: {
      gap: 1,
      minHeight: 0,
      paddingVertical: 1,
      paddingHorizontal: 2,
    },
    label: {
      fontSize: Math.min(t.fs(12), 13),
      fontWeight: '500',
      maxWidth: '100%',
    },
    labelMendatar: { fontSize: Math.min(t.fs(11), 12) },
  });
};
