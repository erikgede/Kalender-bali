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
/** Diam di tanggal/bulan lain selama ini = panah memutar sekali lagi + teks samar. */
const JEDA_INGATKAN = 5000;
/** Panah memutar sekian kali saat baru pindah dari hari ini, sampai pengguna terbiasa (batas BATAS_TEKAN). */
const PUTARAN = 3;
const LAMA_PUTAR = 1000;
const JEDA_PUTAR = 400;
/** Tanggapan ketuk: panah pulang satu putaran cepat, baru tombol meredup. */
const LAMA_PULANG = 420;

/** Keadaan tombol kembali ke hari ini. Simbolnya kini di paling kiri dock (pemilik 20 Des); halaman beranda &
 *  mode bulan mendaftarkan keadaannya lewat prop `hariIni` di BilahAtas, dock membacanya. */
export type TombolHariIni = {
  /** Sedang melihat hari/bulan lain: tombol menyala dengan panah. */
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
 * Tombol kembali ke hari ini di paling kiri dock (pemilik 30 Des): garis saja, tanpa bulatan atau pendar.
 * Hari ini = kalender redup; hari/bulan lain = garis menyala dan menjadi panah yang memutar sampai pengguna terbiasa.
 * Ketuk = tombol mengecil di bawah jari + getar ringan, panah pulang satu putaran cepat, lalu meredup.
 */
export function KembaliHariIni({ lain, kembali, ukuran = UKURAN_HARI_INI, ikon = 36 }: TombolHariIni & { ukuran?: number; ikon?: number }) {
  const t = useTema();
  const w = t.w;
  const getar = useGetar();
  const { hariIni, geser, tanggal, panel, menu, tambah, tutupPopout } = useKalender();
  const nyala = useRef(new Animated.Value(lain ? 1 : 0)).current;
  const pantul = useRef(new Animated.Value(1)).current;
  const putar = useRef(new Animated.Value(1)).current;
  const pulang = useRef(false);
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
  /** Panah memutar n kali; selalu berhenti utuh di sisi kiri. */
  const putarkan = (n: number) => {
    putar.stopAnimation();
    const sekali = [
      Animated.timing(putar, { toValue: 0, duration: 0, useNativeDriver: false }),
      Animated.timing(putar, { toValue: 1, duration: LAMA_PUTAR, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
    ];
    Animated.sequence(
      Array.from({ length: n }, (_, i) => (i ? [Animated.delay(JEDA_PUTAR), ...sekali] : sekali)).flat(),
    ).start();
  };
  const terbuka = !!panel || menu || tambah;
  useEffect(() => {
    if (!lain || terbuka) return;
    const j = setTimeout(() => {
      if (masihAjari()) tampilKeterangan(2000);
      if (t.gerak && masihAjari()) putarkan(1);
    }, JEDA_INGATKAN);
    return () => clearTimeout(j);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lain, terbuka, geser, tanggal, !!tutupPopout, t.gerak]);
  useEffect(() => {
    const ketukan = pulang.current;
    pulang.current = false;
    if (!t.gerak) {
      putar.stopAnimation();
      putar.setValue(1);
      nyala.setValue(lain ? 1 : 0);
      return;
    }
    if (lain) {
      if (masihAjari()) putarkan(PUTARAN);
      else {
        putar.stopAnimation();
        putar.setValue(1);
      }
    }
    const pudar = Animated.timing(nyala, {
      toValue: lain ? 1 : 0,
      duration: lain ? 200 : 260,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    // Baru diketuk: tunggu panah selesai pulang, baru meredup.
    (ketukan && !lain ? Animated.sequence([Animated.delay(LAMA_PULANG), pudar]) : pudar).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lain, t.gerak, nyala]);
  // Tombol mengecil begitu disentuh dan memantul saat dilepas; animasi mati = meredup sebentar (lihat Pressable).
  const sentuh = () => {
    if (!t.gerak) return;
    Animated.timing(pantul, { toValue: 0.84, duration: 80, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  };
  const lepas = () => {
    if (!t.gerak) return;
    Animated.spring(pantul, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
  };
  const tekan = () => {
    getar('ketuk');
    catatDicoba('kembali');
    if (!lain && masihAjari()) tampilKeterangan();
    jumlahTekan = (jumlahTekan ?? 0) + 1;
    AsyncStorage.setItem(KUNCI_TEKAN, String(jumlahTekan)).catch(() => {});
    if (lain && t.gerak) {
      pulang.current = true;
      putar.stopAnimation();
      putar.setValue(0);
      Animated.timing(putar, { toValue: 1, duration: LAMA_PULANG, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start();
    }
    kembali();
  };
  // Bola peraga mengetuk simbol ini: hanya memantul, tanggal pengguna tidak dipindah.
  aksiBola.pantulKembali = () => {
    if (!t.gerak) return;
    pantul.setValue(0.84);
    lepas();
  };
  const sasaran = useSasaranBola('kembali');
  return (
    <Pressable
      onPress={tekan}
      onPressIn={sentuh}
      onPressOut={lepas}
      hitSlop={6}
      ref={sasaran}
      style={({ pressed }) => ({ width: ukuran, height: ukuran, opacity: pressed && !t.gerak ? 0.6 : 1 })}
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
      <Animated.View style={[gaya.isi, { transform: [{ scale: pantul }] }]}>
        {/* Dua ikon ditumpuk: redup tertutup (hari ini) dan menyala berpanah (hari lain), ditukar dengan pudar. */}
        <Animated.View style={[gaya.isi, { opacity: nyala.interpolate({ inputRange: [0, 1], outputRange: [t.terang ? 0.42 : 0.6, 0] }) }]}>
          <IkonKembaliHariIni warna={w.fg} ukuran={ikon} tanggal={hariIni.hari} />
        </Animated.View>
        {/* Terang: hitam, karena kuning di latar ivory hanya 1,9:1. */}
        <Animated.View style={[gaya.isi, { opacity: nyala }]}>
          <IkonKembaliHariIni warna={w.aksenTeks} ukuran={ikon} tanggal={hariIni.hari} putar={putar} />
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
  isi: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  keterangan: { position: 'absolute', width: 120, alignItems: 'center' },
  keteranganTeks: { opacity: 0.55, fontWeight: '500', textAlign: 'center' },
});
