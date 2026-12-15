import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { BIDANG, useTema } from '@/tema';

const { cx, cy } = BIDANG;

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

let sudahMasuk3 = false;

/** Beranda 3 ring: Saptawara (luar, kuning), Pancawara (tengah, putih), Triwara (dalam, merah). */
export const Ring3 = memo(function Ring3({ lebar, saptawara, pancawara, triwara, wuku, gerak = true, children }: Props) {
  const s = lebar / BIDANG.lebar;
  const t = useTema();
  const w = t.w;
  const tinggi = BIDANG.tinggi * s;
  // Saat muncul (buka app, kembali dari 10 ring atau dari layar lain): ring, skala dan jam berputar masuk dari -120°, 0,9 dtk, seperti demo.
  // Sekali per sesi (rencana gerak 15 Des): kembali dari 10 ring / layar lain langsung tampil.
  const putarMasuk = useRef(gerak && !sudahMasuk3).current;
  if (putarMasuk) sudahMasuk3 = true;
  const masuk = useRef(new Animated.Value(putarMasuk ? 0 : 1)).current;
  useEffect(() => {
    if (!putarMasuk) return;
    Animated.timing(masuk, { toValue: 1, duration: 900, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [masuk, putarMasuk]);
  const putar = masuk.interpolate({ inputRange: [0, 1], outputRange: ['-120deg', '0deg'] });
  return (
    <View
      style={{ width: lebar, height: tinggi }}
      accessible
      accessibilityLabel={`Triwara ${triwara}, Pancawara ${pancawara}, Saptawara ${saptawara}, wuku ${wuku}`}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: masuk, transform: [{ rotate: putar }] }]}>
        <Svg width={lebar} height={tinggi} viewBox={`0 0 ${BIDANG.lebar} ${BIDANG.tinggi}`}>
          <Skala besarW={t.terang ? '#8E8E93' : '#9A9A9A'} kecilW={t.terang ? '#C7C7CC' : '#3C3C3C'} />
          <Circle cx={cx} cy={cy} r={150} stroke={w.kuning} strokeWidth={34} fill="none" />
          <Circle cx={cx} cy={cy} r={114} stroke={w.ringPutih} strokeWidth={30} fill="none" />
          <Circle cx={cx} cy={cy} r={82} stroke={w.merah} strokeWidth={26} fill="none" />
        </Svg>
        {children}
      </Animated.View>
      <Svg style={StyleSheet.absoluteFill} width={lebar} height={tinggi} viewBox={`0 0 ${BIDANG.lebar} ${BIDANG.tinggi}`}>
        <TeksMelengkung teks={saptawara} r={150} ukuran={18} isi={w.gelapTeks} />
        <TeksMelengkung teks={pancawara} r={114} ukuran={15} isi={w.gelapTeks} />
        <TeksMelengkung teks={triwara} r={82} ukuran={13.5} isi="#FFFFFF" />
        <TeksMelengkung teks={`Wuku ${wuku}`} r={195} ukuran={12} isi={w.fg2} />
      </Svg>
    </View>
  );
});
