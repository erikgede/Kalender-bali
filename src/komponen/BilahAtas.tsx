import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { useGetar } from '@/getar';
import { IkonKembaliHariIni, IkonMenu, IkonTambah } from './Ikon';
import { tr } from '@/bahasa';
import { LogoBliBali } from './Logo';
import { aksiBola, catatDicoba, useSasaranBola } from './BolaPeraga';

export const TINGGI_ATAS = 64;

// Simbol ↩ di dock (pemilik 20 Des): halaman yang sedang tampil mendaftarkan keadaannya di sini.
let tombolDock: TombolHariIni | null = null;
const pendengar = new Set<() => void>();
export function useTombolHariIniDock() {
  return useSyncExternalStore(
    (f) => (pendengar.add(f), () => pendengar.delete(f)),
    () => tombolDock,
    () => tombolDock,
  );
}
function daftarkan(t: TombolHariIni | null) {
  tombolDock = t;
  pendengar.forEach((f) => f());
}
const UKURAN_HARI_INI = 44;

/** Teks "Kembali ke hari ini" berhenti tampil setelah simbol ditekan lebih dari 5 kali (pemilik 20 Des). */
const KUNCI_TEKAN = 'kb-hint-tekan-hari-ini';
const BATAS_TEKAN = 5;
let jumlahTekan: number | null = null;
AsyncStorage.getItem(KUNCI_TEKAN)
  .then((v) => (jumlahTekan = Math.max(jumlahTekan ?? 0, Number(v) || 0)))
  .catch(() => {});
/** Diam di tanggal/bulan lain selama ini = simbol berdenyut + teks samar (pemilik 20 Des). */
const JEDA_DENYUT = 5000;

/** Keadaan tombol kembali ke hari ini. Simbolnya kini di paling kiri dock (pemilik 20 Des); halaman beranda &
 *  mode bulan mendaftarkan keadaannya lewat prop `hariIni` di BilahAtas, dock membacanya. */
export type TombolHariIni = {
  /** Sedang melihat hari/bulan lain: tombol menyala (bulatan kuning). */
  lain: boolean;
  kembali: () => void;
};

/** Bilah atas beranda & mode bulan: menu ☰ kiri, logo tengah (membuka Tentang), tombol + kanan.
 *  `hariIni` = keadaan simbol ↩ yang tampil di dock. */
export function BilahAtas({ hariIni }: { hariIni?: TombolHariIni }) {
  const { setMenu, tambah, setTambah, setPanel, bukaFitur } = useKalender();
  const { w } = useTema();
  const lain = hariIni?.lain ?? false;
  const kembaliRef = useRef(hariIni?.kembali);
  kembaliRef.current = hariIni?.kembali;
  useEffect(() => {
    if (!hariIni) return;
    daftarkan({ lain, kembali: () => kembaliRef.current?.() });
  }, [lain, !!hariIni]);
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
        <LogoBliBali style={gaya.logo} />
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

/**
 * Simbol ↩ di paling kiri dock. Hari ini = ikon samar saja; hari/bulan lain = bulatan kuning menyala.
 * Ketuk = kembali ke hari ini, dengan tanggapan: getar ringan, tombol memantul, dan gelang kuning memudar keluar.
 */
export function KembaliHariIni({ lain, kembali, ukuran = UKURAN_HARI_INI, ikon = 24 }: TombolHariIni & { ukuran?: number; ikon?: number }) {
  const t = useTema();
  const w = t.w;
  const getar = useGetar();
  const { hariIni, geser, tanggal, panel, menu, tambah, tutupPopout } = useKalender();
  const nyala = useRef(new Animated.Value(lain ? 1 : 0)).current;
  const pantul = useRef(new Animated.Value(1)).current;
  const gelang = useRef(new Animated.Value(0)).current;
  // Diketuk saat sudah di hari ini (pemilik 20 Des): teks samar "Kembali ke hari ini" muncul sebentar di atas simbol,
  // supaya pengguna tahu fungsi tombolnya walau tidak ada yang berpindah.
  const keterangan = useRef(new Animated.Value(0)).current;
  const masihAjari = () => (jumlahTekan ?? 0) <= BATAS_TEKAN;
  const tampilKeterangan = (lama = 1300) => {
    keterangan.stopAnimation();
    if (!t.gerak) {
      keterangan.setValue(1);
      setTimeout(() => keterangan.setValue(0), lama + 300);
      return;
    }
    Animated.sequence([
      Animated.timing(keterangan, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(lama),
      Animated.timing(keterangan, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start();
  };
  // Diam >5 dtk di tanggal/bulan lain: simbol berdenyut 3x (seakan hanya simbol ini yang perlu diperhatikan) +
  // teks samar. Sekali per diam; hitungan diam mulai lagi setiap tanggal/layar berubah.
  const denyut = useRef(new Animated.Value(0)).current;
  const terbuka = !!panel || menu || tambah;
  useEffect(() => {
    if (!lain || terbuka) return;
    const j = setTimeout(() => {
      if (masihAjari()) tampilKeterangan(2000);
      if (!t.gerak) return;
      denyut.setValue(0);
      Animated.loop(
        Animated.sequence([
          Animated.timing(denyut, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(denyut, { toValue: 0, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
        { iterations: 3 },
      ).start();
    }, JEDA_DENYUT);
    return () => {
      clearTimeout(j);
      denyut.stopAnimation();
      denyut.setValue(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lain, terbuka, geser, tanggal, !!tutupPopout, t.gerak]);
  useEffect(() => {
    if (!t.gerak) return nyala.setValue(lain ? 1 : 0);
    Animated.timing(nyala, {
      toValue: lain ? 1 : 0,
      duration: lain ? 200 : 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [lain, t.gerak, nyala]);
  const animasiTekan = () => {
    if (!t.gerak) return;
    pantul.setValue(0.82);
    Animated.spring(pantul, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
    gelang.setValue(0);
    Animated.timing(gelang, { toValue: 1, duration: 480, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  };
  const tekan = () => {
    getar('ketuk');
    catatDicoba('kembali');
    if (!lain && masihAjari()) tampilKeterangan();
    jumlahTekan = (jumlahTekan ?? 0) + 1;
    AsyncStorage.setItem(KUNCI_TEKAN, String(jumlahTekan)).catch(() => {});
    kembali();
    animasiTekan();
  };
  // Bola peraga mengetuk simbol ini: hanya memantul, tanggal pengguna tidak dipindah.
  aksiBola.pantulKembali = animasiTekan;
  const sasaran = useSasaranBola('kembali');
  return (
    <Pressable
      onPress={tekan}
      hitSlop={6}
      ref={sasaran}
      style={{ width: ukuran, height: ukuran }}
      accessibilityRole="button"
      accessibilityLabel={tr('Kembali ke hari ini')}
      accessibilityState={{ disabled: !lain }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          gaya.keterangan,
          {
            bottom: ukuran + 16,
            left: ukuran / 2 - 60,
            opacity: keterangan,
            transform: [{ translateY: keterangan.interpolate({ inputRange: [0, 1], outputRange: [4, 0] }) }],
          },
        ]}
      >
        {/* Dua baris rata tengah, pas di atas simbol (pemilik 20 Des). */}
        <Text style={[gaya.keteranganTeks, { color: w.fg, fontSize: t.fs(12), lineHeight: t.fs(15) }]} numberOfLines={2}>
          {tr('Kembali\nke hari ini')}
        </Text>
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          [gaya.bulat, { borderRadius: ukuran / 2 }],
          {
            borderWidth: 2,
            borderColor: w.kuning,
            opacity: gelang.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }),
            transform: [{ scale: gelang.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
          },
        ]}
      />
      {/* Denyut: gelang kuning tipis mengembang dari simbol. */}
      <Animated.View
        pointerEvents="none"
        style={[
          [gaya.bulat, { borderRadius: ukuran / 2 }],
          {
            borderWidth: 2,
            borderColor: w.kuning,
            opacity: denyut.interpolate({ inputRange: [0, 1], outputRange: [0, 0.7] }),
            transform: [{ scale: denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }],
          },
        ]}
      />
      <Animated.View
        style={[
          [gaya.bulat, { borderRadius: ukuran / 2 }],
          {
            transform: [
              { scale: Animated.multiply(pantul, denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] })) },
            ],
          },
        ]}
      >
        <Animated.View style={[[gaya.bulat, { borderRadius: ukuran / 2 }], { backgroundColor: w.kuning, opacity: nyala }]} />
        {/* Dua ikon ditumpuk: samar (hari ini) dan gelap di atas kuning (hari lain), ditukar dengan pudar. */}
        <Animated.View style={[gaya.ikon, { opacity: nyala.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }) }]}>
          <IkonKembaliHariIni warna={w.fg} ukuran={ikon} tanggal={hariIni.hari} />
        </Animated.View>
        <Animated.View style={[gaya.ikon, { opacity: nyala }]}>
          <IkonKembaliHariIni warna={w.gelapTeks} ukuran={ikon} tanggal={hariIni.hari} />
        </Animated.View>
      </Animated.View>
    </Pressable>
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
  bulat: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: UKURAN_HARI_INI / 2 },
  ikon: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  keterangan: { position: 'absolute', width: 120, alignItems: 'center' },
  keteranganTeks: { opacity: 0.55, fontWeight: '500', textAlign: 'center' },
});
