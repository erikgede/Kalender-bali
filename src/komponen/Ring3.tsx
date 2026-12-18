import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { BIDANG, useTema } from '@/tema';

const { cx, cy } = BIDANG;
/** [jari-jari, tebal, ukuran huruf]: kuning (luar), putih, merah (dalam). Ring tipis (usul pemilik 15 Des): tepi luar
 *  tetap r167, tepi dalam r98 (dulu r69) supaya isi tengah lega; sama dengan tepi dalam 10 ring. */
const KUNING = [156, 22, 16] as const;
const PUTIH = [131, 20, 14] as const;
const MERAH = [107.5, 19, 12.5] as const;

/** Huruf-huruf melengkung di bagian bawah lingkaran berjari-jari r (sama seperti arc() di demo). */
function TeksMelengkung({ teks, r, ukuran, isi }: { teks: string; r: number; ukuran: number; isi: string }) {
  const huruf = teks.toUpperCase().split('');
  const langkah = (((ukuran * 1.05) / r) * 180) / Math.PI;
  return (
    <>
      {huruf.map((c, j) => {
        const phi = ((huruf.length - 1) / 2 - j) * langkah;
        return (
          <G key={j} rotation={phi} originX={cx} originY={cy}>
            <SvgText x={cx} y={cy + r + ukuran * 0.36} fill={isi} fontSize={ukuran} fontWeight="700" textAnchor="middle">
              {c}
            </SvgText>
          </G>
        );
      })}
    </>
  );
}

/** Garis skala jam di luar ring (60 garis, tebal tiap 5 menit). */
const Skala = memo(function Skala({ besarW, kecilW }: { besarW: string; kecilW: string }) {
  const garis = [];
  for (let k = 0; k < 60; k++) {
    const besar = k % 5 === 0;
    const a = ((k * 6 - 90) * Math.PI) / 180;
    const r1 = besar ? 172 : 176;
    const r2 = besar ? 182 : 181;
    garis.push(
      <Line
        key={k}
        x1={cx + r1 * Math.cos(a)}
        y1={cy + r1 * Math.sin(a)}
        x2={cx + r2 * Math.cos(a)}
        y2={cy + r2 * Math.sin(a)}
        stroke={besar ? besarW : kecilW}
        strokeWidth={besar ? 1.6 : 1}
      />,
    );
  }
  return <>{garis}</>;
});

interface Props {
  lebar: number;
  saptawara: string;
  pancawara: string;
  triwara: string;
  wuku: string;
  gerak?: boolean;
  /** Jam (kotak jam, segitiga menit, titik detik) ikut berputar masuk bersama ring. */
  children?: ReactNode;
}

/** Beranda 3 ring: Saptawara (luar, kuning), Pancawara (tengah, putih), Triwara (dalam, merah). */
export const Ring3 = memo(function Ring3({ lebar, saptawara, pancawara, triwara, wuku, gerak = true, children }: Props) {
  const s = lebar / BIDANG.lebar;
  const t = useTema();
  const w = t.w;
  const tinggi = BIDANG.tinggi * s;
  // Saat muncul (buka app, kembali dari 10 ring atau dari layar lain): ring, skala dan jam berputar masuk dari -120°, 0,9 dtk, seperti demo.
  const masuk = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!gerak) return;
    Animated.timing(masuk, { toValue: 1, duration: 900, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [masuk, gerak]);
  const putar = masuk.interpolate({ inputRange: [0, 1], outputRange: ['-120deg', '0deg'] });
  return (
    <View
      style={{ width: lebar, height: tinggi }}
      accessible
      accessibilityLabel={`Triwara ${triwara}, Pancawara ${pancawara}, Saptawara ${saptawara}, wuku ${wuku}`}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: masuk, transform: [{ rotate: putar }] }]}>
        <Svg width={lebar} height={tinggi} viewBox={`0 0 ${BIDANG.lebar} ${BIDANG.tinggi}`}>
          <Skala besarW={t.terang ? '#6E685C' : '#9A968C'} kecilW={t.terang ? '#C9C1AF' : '#3A3A3A'} />
          <Circle cx={cx} cy={cy} r={KUNING[0]} stroke={w.kuning} strokeWidth={KUNING[1]} fill="none" />
          <Circle cx={cx} cy={cy} r={PUTIH[0]} stroke={w.ringPutih} strokeWidth={PUTIH[1]} fill="none" />
          <Circle cx={cx} cy={cy} r={MERAH[0]} stroke={w.merah} strokeWidth={MERAH[1]} fill="none" />
        </Svg>
        {children}
      </Animated.View>
      <Svg style={StyleSheet.absoluteFill} width={lebar} height={tinggi} viewBox={`0 0 ${BIDANG.lebar} ${BIDANG.tinggi}`}>
        <TeksMelengkung teks={saptawara} r={KUNING[0]} ukuran={KUNING[2]} isi={w.gelapTeks} />
        <TeksMelengkung teks={pancawara} r={PUTIH[0]} ukuran={PUTIH[2]} isi={w.teksRingTengah} />
        <TeksMelengkung teks={triwara} r={MERAH[0]} ukuran={MERAH[2]} isi="#F5F1E8" />
        <TeksMelengkung teks={`Wuku ${wuku}`} r={195} ukuran={12} isi={w.fg2} />
      </Svg>
    </View>
  );
});
