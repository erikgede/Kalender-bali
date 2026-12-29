import { Fragment, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { tr } from '@/bahasa';
import { ANGKAT, LAMA_GESER_BARIS, geserBaris, indeksSeret, pindahButir } from '@/gerak';
import { useGetar } from '@/getar';
import { useTema } from '@/tema';

export interface ButirSeret {
  id: string;
  /** Nama untuk pembaca layar. */
  nama: string;
  /** false = ikut bergeser tapi tidak bisa diseret (baris "dihapus · Urungkan"). */
  bisaSeret: boolean;
  isi: (pegangan: ReactNode) => ReactNode;
}

/**
 * Daftar yang urutannya bisa diseret lewat pegangan di tiap baris (pemilik 29 Des): baris yang dipegang terangkat 105%
 * mengikuti jari, baris lain bergeser 200 ms memberi tempat. Urutan baru diserahkan sekali, saat jari dilepas.
 */
export function DaftarSeret({ butir, urutkan }: { butir: ButirSeret[]; urutkan: (id: string[]) => void }) {
  const t = useTema();
  const getar = useGetar();
  const tinggi = useRef<Record<string, number>>({});
  // Nilai geser baru dibuat tiap kali urutan disimpan, jadi posisi nol dan urutan baru tampil di bingkai yang sama.
  const [geser, setGeser] = useState<Record<string, Animated.Value>>({});
  const nilai = (id: string) => (geser[id] ??= new Animated.Value(0));
  const angkat = useRef(new Animated.Value(0)).current;
  const [aktif, setAktif] = useState<string | null>(null);
  const jalan = useRef<{ id: string; dari: number; ke: number; tinggi: number[]; ids: string[] } | null>(null);
  const lama = t.gerak ? LAMA_GESER_BARIS : 0;

  const mulai = (id: string) => {
    if (jalan.current) return false;
    const ids = butir.map((b) => b.id);
    const dari = ids.indexOf(id);
    jalan.current = { id, dari, ke: dari, ids, tinggi: ids.map((x) => tinggi.current[x] ?? 50) };
    setAktif(id);
    getar('ketuk');
    Animated.timing(angkat, { toValue: 1, duration: t.gerak ? 140 : 0, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    return true;
  };
  const gerak = (dy: number) => {
    const j = jalan.current;
    if (!j) return;
    // Baris tidak bisa ditarik jauh keluar dari daftar.
    const atas = -j.tinggi.slice(0, j.dari).reduce((a, b) => a + b, 0) - 16;
    const bawah = j.tinggi.slice(j.dari + 1).reduce((a, b) => a + b, 0) + 16;
    const y = Math.max(atas, Math.min(bawah, dy));
    nilai(j.id).setValue(y);
    const ke = indeksSeret(j.tinggi, j.dari, y);
    if (ke === j.ke) return;
    j.ke = ke;
    getar('tik');
    j.ids.forEach((id, i) => {
      if (i === j.dari) return;
      Animated.timing(nilai(id), {
        toValue: geserBaris(j.tinggi, j.dari, ke, i),
        duration: lama,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });
  };
  const lepas = () => {
    const j = jalan.current;
    if (!j) return;
    Animated.parallel([
      Animated.timing(nilai(j.id), {
        toValue: geserBaris(j.tinggi, j.dari, j.ke, j.dari),
        duration: lama,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(angkat, { toValue: 0, duration: lama, easing: Easing.out(Easing.quad), useNativeDriver: false }),
    ]).start(() => {
      jalan.current = null;
      setAktif(null);
      setGeser({});
      if (j.ke !== j.dari) urutkan(pindahButir(j.ids, j.dari, j.ke));
    });
  };
  const pindahSatu = (id: string, d: number) => {
    const ids = butir.map((b) => b.id);
    const dari = ids.indexOf(id);
    const ke = dari + d;
    if (jalan.current || ke < 0 || ke >= ids.length) return;
    urutkan(pindahButir(ids, dari, ke));
  };
  const aksi = useRef({ mulai, gerak, lepas, pindahSatu });
  aksi.current = { mulai, gerak, lepas, pindahSatu };

  return (
    <>
      {butir.map((b, i) => {
        const diangkat = aktif === b.id;
        const garis = i < butir.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.w.garis3 };
        return (
          <Animated.View
            key={b.id}
            onLayout={(e) => (tinggi.current[b.id] = e.nativeEvent.layout.height)}
            style={[
              garis,
              { transform: [{ translateY: nilai(b.id) }, { scale: diangkat ? angkat.interpolate({ inputRange: [0, 1], outputRange: [1, ANGKAT] }) : 1 }] },
              diangkat && [gaya.angkat, { backgroundColor: t.w.garis2, borderBottomColor: 'transparent' }],
            ]}
          >
            <Fragment>{b.isi(b.bisaSeret && butir.length > 1 ? <Pegangan id={b.id} nama={b.nama} aksi={aksi} /> : null)}</Fragment>
          </Animated.View>
        );
      })}
    </>
  );
}

type Aksi = { mulai: (id: string) => boolean; gerak: (dy: number) => void; lepas: () => void; pindahSatu: (id: string, d: number) => void };

/** Tiga garis di kanan baris: tempat memegang untuk menyeret (di luar ini, baris tetap bisa diketuk & digulir). */
function Pegangan({ id, nama, aksi }: { id: string; nama: string; aksi: { current: Aksi } }) {
  const { w } = useTema();
  const pan = useMemo(() => {
    let punya = false;
    const selesai = () => {
      if (punya) aksi.current.lepas();
      punya = false;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => (punya = aksi.current.mulai(id)),
      onPanResponderMove: (_, g) => punya && aksi.current.gerak(g.dy),
      onPanResponderRelease: selesai,
      onPanResponderTerminate: selesai,
      // Gulir layar tidak boleh mengambil alih selagi baris dipegang.
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
    });
  }, [id, aksi]);
  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${tr('Ubah urutan')} ${nama}`}
      accessibilityActions={[
        { name: 'increment', label: tr('Naikkan') },
        { name: 'decrement', label: tr('Turunkan') },
      ]}
      onAccessibilityAction={(e) => aksi.current.pindahSatu(id, e.nativeEvent.actionName === 'increment' ? -1 : 1)}
      style={[gaya.pegangan, Platform.OS === 'web' && ({ touchAction: 'none', cursor: 'grab', userSelect: 'none' } as object)]}
    >
      <Svg width={20} height={20} viewBox="0 0 20 20">
        <Path d="M3 6h14M3 10h14M3 14h14" stroke={w.abu} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const gaya = StyleSheet.create({
  angkat: {
    zIndex: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  pegangan: { width: 44, height: 50, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
});
