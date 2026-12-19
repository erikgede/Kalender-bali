import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { useGetar } from '@/getar';
import { IkonKembaliHariIni, IkonMenu, IkonTambah } from './Ikon';
import { tr } from '@/bahasa';
import { LogoBliBali } from './Logo';

export const TINGGI_ATAS = 64;
const UKURAN_HARI_INI = 44;

/** Tombol kembali ke hari ini (pemilik 19 Des): selalu ada di bawah tombol +. */
export type TombolHariIni = {
  /** Sedang melihat hari/bulan lain: tombol menyala (bulatan kuning). */
  lain: boolean;
  kembali: () => void;
  /** Bilah atas dinaikkan di atas isi layar (ring/judul bulan) supaya tombol di bawah + tetap bisa diketuk.
   *  Matikan saat pop-out terbuka agar tombol ikut tertutup lapisan redup. */
  angkat?: boolean;
};

/** Bilah atas beranda & mode bulan: menu ☰ kiri, logo tengah (membuka Tentang), tombol + kanan,
 *  dan tombol kembali ke hari ini di bawah tombol +. */
export function BilahAtas({ hariIni }: { hariIni?: TombolHariIni }) {
  const { setMenu, tambah, setTambah, setPanel, bukaFitur } = useKalender();
  const { w } = useTema();
  return (
    <View style={[gaya.atas, hariIni?.angkat !== false && gaya.naik]}>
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
      {hariIni && <KembaliHariIni {...hariIni} />}
    </View>
  );
}

/**
 * Simbol ↩ di bawah tombol +. Hari ini = ikon samar saja; hari/bulan lain = bulatan kuning menyala.
 * Ketuk = kembali ke hari ini, dengan tanggapan: getar ringan, tombol memantul, dan gelang kuning memudar keluar.
 */
function KembaliHariIni({ lain, kembali }: TombolHariIni) {
  const t = useTema();
  const w = t.w;
  const getar = useGetar();
  const nyala = useRef(new Animated.Value(lain ? 1 : 0)).current;
  const pantul = useRef(new Animated.Value(1)).current;
  const gelang = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!t.gerak) return nyala.setValue(lain ? 1 : 0);
    Animated.timing(nyala, {
      toValue: lain ? 1 : 0,
      duration: lain ? 200 : 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [lain, t.gerak, nyala]);
  const tekan = () => {
    getar('ketuk');
    kembali();
    if (!t.gerak) return;
    pantul.setValue(0.82);
    Animated.spring(pantul, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
    gelang.setValue(0);
    Animated.timing(gelang, { toValue: 1, duration: 480, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  };
  return (
    <Pressable
      onPress={tekan}
      hitSlop={6}
      style={gaya.hariIni}
      accessibilityRole="button"
      accessibilityLabel={tr('Kembali ke hari ini')}
      accessibilityState={{ disabled: !lain }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          gaya.bulat,
          {
            borderWidth: 2,
            borderColor: w.kuning,
            opacity: gelang.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }),
            transform: [{ scale: gelang.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
          },
        ]}
      />
      <Animated.View style={[gaya.bulat, { transform: [{ scale: pantul }] }]}>
        <Animated.View style={[gaya.bulat, { backgroundColor: w.kuning, opacity: nyala }]} />
        {/* Dua ikon ditumpuk: samar (hari ini) dan gelap di atas kuning (hari lain), ditukar dengan pudar. */}
        <Animated.View style={[gaya.ikon, { opacity: nyala.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }) }]}>
          <IkonKembaliHariIni warna={w.fg} />
        </Animated.View>
        <Animated.View style={[gaya.ikon, { opacity: nyala }]}>
          <IkonKembaliHariIni warna={w.gelapTeks} />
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
  naik: { zIndex: 5 },
  tombol: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 60, height: 55 },
  // Tepat di bawah tombol + (lebar 48, tepi kanan 14), tengahnya sejajar.
  hariIni: {
    position: 'absolute',
    right: 14 + (48 - UKURAN_HARI_INI) / 2,
    top: TINGGI_ATAS - 4,
    width: UKURAN_HARI_INI,
    height: UKURAN_HARI_INI,
  },
  bulat: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: UKURAN_HARI_INI / 2 },
  ikon: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
