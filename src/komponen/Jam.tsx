import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { BIDANG, useGaya, type Tema } from '@/tema';

const { cx, cy } = BIDANG;

/** Lebar kotak jam (satuan bidang) per jumlah angka: 1-9 satu angka, 10-12 dua angka. */
const LEBAR_JAM = [0, 16, 21];
/** Jam format 12 jam (1-12), angka biasa (pemilik 20 Des, menggantikan Romawi PR 136). */
const jam12 = (h: number) => String(h % 12 || 12);

/**
 * Jam analog yang mengorbit di luar ring: kotak jam kuning berangka 1-12 (format 12 jam), bulatan menit
 * berisi angka menit, titik detik merah halus di tengah garis skala, di atas kotak jam. Hanya komponen ini yang diperbarui tiap detik.
 */
export function Jam({ skala, gerak }: { skala: number; gerak: boolean }) {
  const gaya = useGaya(buatGaya);
  const [kini, setKini] = useState(() => new Date());
  useEffect(() => {
    // Tiap detik, juga saat animasi mati: titik detik lalu berdetik (lompat per detik) seperti demo.
    let t: ReturnType<typeof setInterval> | undefined;
    const awal = setTimeout(
      () => {
        setKini(new Date());
        t = setInterval(() => setKini(new Date()), 1000);
      },
      1000 - (Date.now() % 1000),
    );
    return () => {
      clearTimeout(awal);
      if (t) clearInterval(t);
    };
  }, [gerak]);

  const detik = useRef(new Animated.Value(0)).current;
  const awalDetik = useRef((Date.now() % 60_000) / 60_000).current;
  useEffect(() => {
    if (!gerak) return;
    detik.setValue(0);
    const anim = Animated.loop(
      Animated.timing(detik, { toValue: 1, duration: 60_000, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [gerak, detik]);

  const H = kini.getHours();
  const M = kini.getMinutes();
  const m = gerak ? M + kini.getSeconds() / 60 : M;
  const jamDeg = ((H % 12) + m / 60) * 30;
  const menitDeg = m * 6;
  const px = (v: number) => v * skala;

  const R_DETIK = 177;
  const putarDetik = gerak
    ? detik.interpolate({
        inputRange: [0, 1],
        outputRange: [`${awalDetik * 360}deg`, `${awalDetik * 360 + 360}deg`],
      })
    : `${kini.getSeconds() * 6}deg`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Kotak jam: lapisan paling bawah, lalu bulatan menit, lalu titik detik paling atas. */}
      <View style={[gaya.kotakJam, kotakJam(jamDeg, jam12(H), px)]}>
        <Text allowFontScaling={false} style={[gaya.teksJam, { fontSize: px(11), lineHeight: px(13) }]}>
          {jam12(H)}
        </Text>
      </View>
      {/* Bulatan menit (pemilik 20 Des, dulu segitiga): pusat r177, tepi dalam tepat di tepi luar ring (r167). */}
      <View
        style={{
          position: 'absolute',
          left: px(cx - 192),
          top: px(cy - 192),
          width: px(384),
          height: px(384),
          transform: [{ rotate: `${menitDeg}deg` }],
        }}
      >
        <View
          style={[
            gaya.bulatMenit,
            { left: px(192 - 10), top: px(5), width: px(20), height: px(20), transform: [{ rotate: `${-menitDeg}deg` }] },
          ]}
        >
          <Text allowFontScaling={false} style={[gaya.menit, { fontSize: px(9), lineHeight: px(11) }]}>
            {String(M).padStart(2, '0')}
          </Text>
        </View>
      </View>
      {/* Titik detik: di tengah garis skala jam (r 172-182), digambar paling akhir = lapisan paling atas. */}
      <Animated.View
        style={{
          position: 'absolute',
          left: px(cx - R_DETIK),
          top: px(cy - R_DETIK),
          width: px(2 * R_DETIK),
          height: px(2 * R_DETIK),
          transform: [{ rotate: putarDetik }],
        }}
      >
        <View style={[gaya.detik, { left: px(R_DETIK - 3), top: px(-3), width: px(6), height: px(6) }]} />
      </Animated.View>
    </View>
  );
}

/**
 * Posisi kotak jam (tegak, tidak ikut miring karena lebarnya beda per angka). Jaraknya dari pusat
 * diatur supaya sisi dalam kotak tidak menimpa ring kuning (tepi luar r167), berapa pun lebar angkanya.
 */
function kotakJam(deg: number, angka: string, px: (v: number) => number) {
  const w = LEBAR_JAM[angka.length];
  const h = 18;
  const a = (deg * Math.PI) / 180;
  const jangkau = (w / 2) * Math.abs(Math.sin(a)) + (h / 2) * Math.abs(Math.cos(a));
  const r = Math.max(178, 169 + jangkau);
  const x = cx + r * Math.sin(a);
  const y = cy - r * Math.cos(a);
  return { left: px(x - w / 2), top: px(y - h / 2), width: px(w), height: px(h) };
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    bulatMenit: {
      position: 'absolute',
      borderRadius: 99,
      backgroundColor: w.fg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menit: { textAlign: 'center', fontWeight: '700', color: w.bg, fontVariant: ['tabular-nums'] },
    detik: {
      position: 'absolute',
      borderRadius: 99,
      backgroundColor: w.merah,
      shadowColor: w.merah,
      shadowOpacity: 0.7,
      shadowRadius: 4,
    },
    kotakJam: {
      position: 'absolute',
      borderRadius: 4,
      backgroundColor: w.amber,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: w.amber,
      shadowOpacity: 0.55,
      shadowRadius: 8,
    },
    teksJam: { fontWeight: '700', color: w.gelapTeks, fontVariant: ['tabular-nums'] },
  });
};
