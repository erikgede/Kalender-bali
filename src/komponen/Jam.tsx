import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { BIDANG, useGaya, type Tema } from '@/tema';

const { cx, cy } = BIDANG;

/**
 * Jam analog yang mengorbit di luar ring: kotak jam emas (miring mengikuti sudut), segitiga menit
 * lancip ke luar, titik detik merah halus di tengah garis skala, di atas kotak jam. Hanya komponen ini yang diperbarui tiap detik.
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

  const posisi = (deg: number, r: number, ukuran: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return {
      left: px(cx + r * Math.cos(a) - ukuran / 2),
      top: px(cy + r * Math.sin(a) - ukuran / 2),
      width: px(ukuran),
      height: px(ukuran),
    };
  };

  const R_DETIK = 177;
  const putarDetik = gerak
    ? detik.interpolate({
        inputRange: [0, 1],
        outputRange: [`${awalDetik * 360}deg`, `${awalDetik * 360 + 360}deg`],
      })
    : `${kini.getSeconds() * 6}deg`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Kotak jam: lapisan paling bawah, lalu segitiga menit, lalu titik detik paling atas. */}
      <View style={[gaya.kotakJam, posisi(jamDeg, 178, 22), { transform: [{ rotate: `${jamDeg}deg` }] }]}>
        <Text allowFontScaling={false} style={[gaya.teksJam, { fontSize: px(11), transform: [{ rotate: `${-jamDeg}deg` }] }]}>
          {String(H).padStart(2, '0')}
        </Text>
      </View>
      {/* Segitiga menit */}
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
            gaya.segitiga,
            { left: px(192 - 10), borderLeftWidth: px(10), borderRightWidth: px(10), borderBottomWidth: px(26) },
          ]}
        />
        <Text
          allowFontScaling={false}
          style={[
            gaya.menit,
            { left: px(192 - 9), top: px(10.5), width: px(18), fontSize: px(9), transform: [{ rotate: `${-menitDeg}deg` }] },
          ]}
        >
          {String(M).padStart(2, '0')}
        </Text>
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

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    segitiga: {
      position: 'absolute',
      top: 0,
      width: 0,
      height: 0,
      borderLeftColor: 'transparent',
      borderRightColor: 'transparent',
      borderBottomColor: w.fg,
    },
    menit: { position: 'absolute', textAlign: 'center', fontWeight: '700', color: w.bg },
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
    teksJam: { fontWeight: '700', color: w.gelapTeks },
  });
};
