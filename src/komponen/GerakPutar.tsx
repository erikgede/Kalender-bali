import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, type HostInstance, StyleProp, ViewStyle } from 'react-native';
import { useTema } from '@/tema';

/** Lama perpindahan saat HP diputar (mirip app Kalender bawaan iOS). */
const LAMA = 460;
/** Batas waktu sesudah orientasi berganti di mana perubahan posisi dianggap bagian dari putaran. */
const JENDELA = 900;
const KURVA = Easing.bezier(0.32, 0.72, 0, 1);

type Kotak = { x: number; y: number; w: number; h: number; u: number; py: number };

/**
 * Pembungkus yang meluncur mulus dari posisi lama ke posisi barunya ketika tata letak tegak <-> mendatar berganti
 * (teknik FLIP): isi langsung digambar di tempat & ukuran baru, lalu digeser/diskalakan dari tempat lamanya
 * ke tempat baru dengan transformasi (lancar, memakai native driver). Tidak dipakai bersarang.
 *
 * `mendatar` = pemicu (berubah saat HP diputar). `skala` = ikut diskalakan (ring/grid; proporsinya tetap),
 * selain itu hanya bergeser (bilah atas, kartu, panel). `ukuran` = lebar isi yang jadi acuan skala (bawaan: lebar
 * pembungkus), `pusatY` = jarak titik pusat skala dari atas pembungkus (bawaan: tengah), mis. pusat ring.
 */
export function GerakPutar({
  mendatar,
  skala = false,
  ukuran,
  pusatY,
  style,
  children,
}: {
  mendatar: boolean;
  skala?: boolean;
  ukuran?: number;
  pusatY?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const { gerak } = useTema();
  const ref = useRef<HostInstance>(null);
  const lama = useRef<Kotak | null>(null);
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const sk = useRef(new Animated.Value(1)).current;
  const op = useRef(new Animated.Value(1)).current;
  const pemicu = useRef(mendatar);
  const sampai = useRef(0);
  const cadangan = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Orientasi berganti: sembunyikan sesaat (1-2 bingkai sebelum posisi baru terukur) supaya tidak ada kedipan
  // di posisi baru, lalu tampilkan lagi begitu animasi dimulai. Cadangan: tampil lagi setelah 300 md.
  if (pemicu.current !== mendatar) {
    pemicu.current = mendatar;
    if (gerak && lama.current) {
      sampai.current = Date.now() + JENDELA;
      op.setValue(0);
    }
  }
  useEffect(() => {
    if (!sampai.current) return;
    clearTimeout(cadangan.current);
    cadangan.current = setTimeout(() => op.setValue(1), 300);
  }, [mendatar, op]);
  useEffect(() => () => clearTimeout(cadangan.current), []);

  const ukur = () => {
    ref.current?.measureInWindow((x, y, w, h) => {
      if (!w || !h) return;
      const baru = { x, y, w, h, u: ukuran ?? w, py: pusatY ?? h / 2 };
      const l = lama.current;
      lama.current = baru;
      if (!l || Date.now() > sampai.current) return;
      sampai.current = 0;
      const s = skala ? l.u / baru.u : 1;
      // Transformasi berpusat di titik pusat (tengah kotak atau pusat ring): geser dari pusat lama ke pusat baru.
      const dx = l.x + l.w / 2 - (x + w / 2);
      const dy = skala ? l.y + l.py - (y + baru.py) : l.y - y;
      tx.setValue(dx);
      ty.setValue(dy);
      sk.setValue(s);
      op.setValue(1);
      const t = (v: Animated.Value, ke: number) =>
        Animated.timing(v, { toValue: ke, duration: LAMA, easing: KURVA, useNativeDriver: true });
      Animated.parallel([t(tx, 0), t(ty, 0), t(sk, 1)]).start();
    });
  };

  return (
    <Animated.View
      ref={ref as never}
      style={[
        style,
        {
          opacity: op,
          transform: [{ translateX: tx }, { translateY: ty }, { scale: sk }],
          transformOrigin: pusatY === undefined ? undefined : ['50%', pusatY, 0],
        },
      ]}
      onLayout={ukur}
      pointerEvents="box-none"
    >
      {children}
    </Animated.View>
  );
}
