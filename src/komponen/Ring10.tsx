import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { NAMA_WEWARAN } from '@/mesin';
import { BIDANG, useGaya, useTema, type Tema } from '@/tema';

const { cx, cy, lebar: LB, tinggi: TB } = BIDANG;
/** Sudut tiap wara (derajat dari jam 12): ke-10 label tersebar merata tiap 36°, Ekawara (1) di jam 12 lalu searah
 *  jarum jam (usul pemilik 12 Des). Segmen hari ini menghadap labelnya. */
const SUDUT = Array.from({ length: 10 }, (_, k) => k * 36);
/** Pusat kotak label: di elips sekeliling ring (lebar bidang terbatas, jadi kotak samping menumpang di tepi ring). */
const RX = 148;
const RY = 190;
const KOTAK = SUDUT.map((d) => {
  const a = ((d - 90) * Math.PI) / 180;
  return [195 + RX * Math.cos(a), 215 + RY * Math.sin(a)];
});
/** Urutan munculnya label: 10, 8, 6, 4, 2, 1, 3, 5, 7, 9. */
const URUTAN_LABEL = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0];
/** Ring tipis (usul pemilik 15 Des): tepi luar tetap r167, tiap ring 6,9 (tebal 5,4), jadi tepi dalam r98 = sama dengan 3 ring. */
const RW = 6.9;
const TEBAL = 5.4;
const R0 = 167 - 10 * RW;

function titik(deg: number, r: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function busur(r: number, a1: number, a2: number) {
  const [x1, y1] = titik(a1, r);
  const [x2, y2] = titik(a2, r);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function geometri(k: number) {
  const ro = R0 + RW * (k + 1) - (RW - TEBAL) / 2;
  const r = ro - TEBAL / 2;
  const n = k + 1;
  const langkah = 360 / n;
  const celah = ((2 / r) * 180) / Math.PI;
  const mulai = SUDUT[k] - langkah / 2 + celah / 2;
  return { r, n, langkah, celah, mulai };
}

const Pita = memo(function Pita({ k, lebar, c }: { k: number; lebar: number; c: string }) {
  const { r, n, langkah, celah, mulai } = geometri(k);
  return (
    <Svg width={lebar} height={(lebar * TB) / LB} viewBox={`0 0 ${LB} ${TB}`}>
      {n === 1 ? (
        <Circle cx={cx} cy={cy} r={r} stroke={c} strokeWidth={TEBAL} fill="none" />
      ) : (
        Array.from({ length: n }, (_, j) => (
          <Path
            key={j}
            d={busur(r, mulai + j * langkah, mulai + j * langkah + langkah - celah)}
            stroke={c}
            strokeOpacity={j === 0 ? 1 : 0.24}
            strokeWidth={TEBAL}
            fill="none"
          />
        ))
      )}
    </Svg>
  );
});

const kurva = Easing.bezier(0.2, 0.8, 0.2, 1);

/**
 * Beranda 10 ring: pita bersegmen tanpa teks (ring ke-n dibagi n, segmen hari ini menyala dan
 * menghadap labelnya). Label 2 baris tersebar merata di sekeliling ring (nomor + nama wara, nilai) dengan garis penunjuk.
 * Animasi masuk ~0,9 dtk: ring berputar dari -25°, lalu label muncul berurutan 10,8,6,4,2,1,3,5,7,9.
 */
// Animasi masuk tampil SETIAP kali (keputusan pemilik 15 Des: ciri khas app, jangan dibuat sekali per sesi).
export function Ring10({ lebar, wewaran, gerak }: { lebar: number; wewaran: string[]; gerak: boolean }) {
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const WARNA = [w.kuning, w.ringPutih, w.merah];
  const lbl = (k: number) => w.label10 ?? WARNA[k % 3];
  const s = lebar / LB;
  const px = (v: number) => v * s;
  // Di layar kecil label ikut mengecil sedikit supaya tidak bertabrakan.
  const kl = Math.min(1, s / 0.92);
  const ring = useRef(Array.from({ length: 10 }, () => new Animated.Value(gerak ? 0 : 1))).current;
  const label = useRef(Array.from({ length: 10 }, () => new Animated.Value(gerak ? 0 : 1))).current;

  useEffect(() => {
    if (!gerak) return;
    const anim = Animated.parallel([
      ...ring.map((v, k) => {
        const tk = (0.0168 * k + 0.0024 * k * k) * 0.9;
        return Animated.timing(v, {
          toValue: 1,
          delay: tk * 1000,
          duration: (0.6 - tk) * 1000,
          easing: kurva,
          useNativeDriver: true,
        });
      }),
      ...label.map((v, k) =>
        Animated.timing(v, {
          toValue: 1,
          delay: (0.555 + 0.024 * URUTAN_LABEL[k]) * 1000,
          duration: 180,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
          useNativeDriver: true,
        }),
      ),
    ]);
    anim.start();
    return () => anim.stop();
  }, [gerak, ring, label]);

  return (
    <View
      style={StyleSheet.absoluteFill}
      accessible
      accessibilityLabel={NAMA_WEWARAN.map((n, k) => `${n} ${wewaran[k]}`).join(', ')}
    >
      {ring.map((v, k) => (
        <Animated.View
          key={k}
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: v.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }),
              transform: [
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-25deg', '0deg'] }) },
                { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
              ],
            },
          ]}
        >
          <Pita k={k} lebar={lebar} c={WARNA[k % 3]} />
        </Animated.View>
      ))}

      {label.map((v, k) => {
        const { r } = geometri(k);
        const [dx, dy] = titik(SUDUT[k], r);
        const [ax, ay] = KOTAK[k];
        const c = WARNA[k % 3];
        return (
          <Animated.View key={`g${k}`} style={[StyleSheet.absoluteFill, { opacity: v }]} pointerEvents="none">
            <Svg width={lebar} height={px(TB)} viewBox={`0 0 ${LB} ${TB}`}>
              <Line x1={dx} y1={dy} x2={ax} y2={ay} stroke={c} strokeWidth={1.5} />
              <Circle cx={dx} cy={dy} r={3.5} fill={c} stroke={w.bg} strokeWidth={1} />
            </Svg>
          </Animated.View>
        );
      })}

      {label.map((v, k) => {
        const c = lbl(k);
        const [bx, by] = KOTAK[k];
        return (
          <Animated.View
            key={`k${k}`}
            pointerEvents="none"
            style={[
              gaya.kotak,
              {
                left: px(bx - 46),
                top: px(by) - 20 * kl,
                height: 40 * kl,
                width: px(92),
                borderColor: c,
                opacity: v,
                transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
              },
            ]}
          >
            <View style={gaya.baris}>
              <View style={[gaya.nomor, { borderColor: c, width: 16 * kl, height: 16 * kl, borderRadius: 8 * kl }]}>
                <Text allowFontScaling={false} style={[gaya.teksNomor, { color: c, fontSize: 11 * kl, lineHeight: 13 * kl }]}>{k + 1}</Text>
              </View>
              <Text allowFontScaling={false} style={[gaya.wara, { fontSize: 11 * kl, lineHeight: 15 * kl }]} numberOfLines={1}>
                {NAMA_WEWARAN[k]}
              </Text>
            </View>
            <Text allowFontScaling={false} style={[gaya.nilai, { color: c, fontSize: 13 * kl, lineHeight: 15 * kl }]} numberOfLines={1}>
              {wewaran[k] || '–'}
            </Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
  kotak: {
    position: 'absolute',
    height: 40,
    paddingHorizontal: 4,
    backgroundColor: w.bg,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  baris: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nomor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teksNomor: { fontSize: 11, fontWeight: '700', lineHeight: 13 },
  wara: { color: w.fg2, fontSize: 11, lineHeight: 15 },
  nilai: { fontSize: 13, fontWeight: '700', lineHeight: 15 },
});
};
