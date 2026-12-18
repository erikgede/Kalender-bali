import { memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Line, Text as T } from 'react-native-svg';
import { NAMA_WEWARAN, teksPenanggal, type HariBali } from '@/mesin';
import { BIDANG, useTema } from '@/tema';
import { tr } from '@/bahasa';

const { cx, cy, lebar: LB, tinggi: TB } = BIDANG;
/** Mode bubble (redesain 18 Des, pengganti 10 ring; gambar acuan pemilik). Bulatan tengah = hari, tanggal, bulan
 *  (ditulis oleh beranda di atas SVG ini). 14 bulatan di sekeliling elips: 10 wewaran bernomor + Sasih (penanggal),
 *  Ingkel, Wuku (bhatara), Tahun Saka. Triwara merah, Pancawara putih (hitam di terang), Saptawara kuning = besar &
 *  menyala; Wuku & Saka = besar bergaris putus kuning. */
const RX = 153;
const RY = 178;
const R_BESAR = 38;
const R_KECIL = 25.5;
export const R_TENGAH = 92;

type Jenis = 'merah' | 'putih' | 'kuning' | 'sorot' | null;
interface Item {
  no: string;
  label: string;
  nilai: string;
  jenis: Jenis;
  tambahan?: string;
}

/** Posisi pusat tiap bulatan: disebar di keliling elips menurut ukurannya (jarak antarbulatan rata). */
function susun(jari: number[]): [number, number][] {
  const N = 720;
  const titik: [number, number][] = [];
  const pj = [0];
  for (let k = 0; k <= N; k++) {
    const a = -Math.PI / 2 + (k / N) * 2 * Math.PI;
    titik.push([cx + RX * Math.cos(a), cy + RY * Math.sin(a)]);
    if (k) pj.push(pj[k - 1] + Math.hypot(titik[k][0] - titik[k - 1][0], titik[k][1] - titik[k - 1][1]));
  }
  const keliling = pj[N];
  const celah = jari.map((r, i) => r + jari[(i + 1) % jari.length]);
  const total = celah.reduce((a, b) => a + b, 0);
  const hasil: [number, number][] = [];
  let acc = 0;
  for (let i = 0; i < jari.length; i++) {
    const tgt = (acc / total) * keliling;
    let k = 0;
    while (pj[k] < tgt) k++;
    hasil.push(titik[k]);
    acc += celah[i];
  }
  return hasil;
}

const JARI = [0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0].map((b) => (b ? R_BESAR : R_KECIL));
const POS = susun(JARI);

export const Bubble = memo(function Bubble({
  lebar,
  hari,
  wewaran,
  gerak,
}: {
  lebar: number;
  hari: HariBali;
  /** Nama Ekawara..Dasawara dengan ejaan pilihan pengguna. */
  wewaran: string[];
  gerak: boolean;
}) {
  const { w, terang } = useTema();
  const ww = wewaran;
  const pen = teksPenanggal(hari.sasih).replace('Penanggal', 'Pen.').replace('Pangelong', 'Pang.');
  const item: Item[] = useMemo(
    () => [
      { no: '2', label: NAMA_WEWARAN[1], nilai: ww[1], jenis: null },
      { no: '3', label: NAMA_WEWARAN[2], nilai: ww[2], jenis: 'merah' },
      { no: '4', label: NAMA_WEWARAN[3], nilai: ww[3], jenis: null },
      { no: '', label: 'Sasih', nilai: hari.sasih.sasih, jenis: null, tambahan: pen },
      { no: '5', label: NAMA_WEWARAN[4], nilai: ww[4], jenis: 'putih' },
      { no: '6', label: NAMA_WEWARAN[5], nilai: ww[5], jenis: null },
      { no: '7', label: NAMA_WEWARAN[6], nilai: ww[6], jenis: 'kuning' },
      { no: '8', label: NAMA_WEWARAN[7], nilai: ww[7], jenis: null },
      { no: '', label: 'Wuku', nilai: hari.wuku, jenis: 'sorot', tambahan: `B. ${hari.bhatara}` },
      { no: '9', label: NAMA_WEWARAN[8], nilai: ww[8], jenis: null },
      { no: '', label: 'Ingkel', nilai: hari.ingkel, jenis: null },
      { no: '', label: tr('Tahun Saka'), nilai: String(hari.sasih.tahunSaka), jenis: 'sorot' },
      { no: '10', label: NAMA_WEWARAN[9], nilai: ww[9], jenis: null },
      { no: '1', label: NAMA_WEWARAN[0], nilai: ww[0] || '—', jenis: null },
    ],
    [ww, hari, pen],
  );

  const warna = (j: Jenis) =>
    j === 'merah' ? w.merah : j === 'putih' ? w.ringPutih : j === 'kuning' || j === 'sorot' ? w.kuning : w.fg;
  const warnaNo = (j: Jenis) => (j === 'merah' ? w.minggu : j === 'kuning' ? w.kuning : w.fg);

  // Masuk: bulatan tengah dulu, lalu bulatan sekeliling membesar & muncul (~0,7 dtk).
  const muncul = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!gerak) return;
    Animated.timing(muncul, { toValue: 1, duration: 650, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [gerak, muncul]);

  const tinggi = (lebar * TB) / LB;
  const label = item.map((x) => `${x.no ? `${x.no} ` : ''}${x.label} ${x.nilai}`).join(', ');
  return (
    <View style={{ width: lebar, height: tinggi }} accessible accessibilityLabel={label}>
      <Animated.View
        style={{
          position: 'absolute',
          inset: 0,
          opacity: muncul,
          transform: [{ scale: muncul.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }],
        }}
      >
        <Svg width={lebar} height={tinggi} viewBox={`0 0 ${LB} ${TB}`}>
          {/* Garis penghubung: putus-putus samar; 3 wewaran inti = garis penuh berwarna. */}
          {item.map((x, i) => {
            const inti = x.jenis && x.jenis !== 'sorot';
            return (
              <Line
                key={`g${i}`}
                x1={cx}
                y1={cy}
                x2={POS[i][0]}
                y2={POS[i][1]}
                stroke={inti ? warna(x.jenis) : w.fg}
                strokeOpacity={inti ? 0.8 : 0.2}
                strokeWidth={inti ? 1.4 : 1}
                strokeDasharray={inti ? undefined : '2 4'}
              />
            );
          })}
          <Circle cx={cx} cy={cy} r={R_TENGAH + 6} fill="none" stroke={w.fg} strokeOpacity={0.09} strokeWidth={10} />
          <Circle cx={cx} cy={cy} r={R_TENGAH} fill={w.kartu} stroke={w.fg} strokeOpacity={0.25} />
          {item.map((x, i) => {
            const [bx, by] = POS[i];
            if (x.jenis) {
              const c = warna(x.jenis);
              const sorot = x.jenis === 'sorot';
              const panjang = x.nilai.length;
              return (
                <Bulatan key={i}>
                  {/* Cahaya: beberapa lingkaran samar (filter blur tidak seragam di Android/iOS/web). */}
                  {[10, 6, 3].map((d, k) => (
                    <Circle key={k} cx={bx} cy={by} r={R_BESAR + d / 2} fill="none" stroke={c} strokeWidth={d} strokeOpacity={(sorot ? 0.05 : 0.09) * (k + 1)} />
                  ))}
                  <Circle
                    cx={bx}
                    cy={by}
                    r={R_BESAR}
                    fill={w.kartu}
                    stroke={c}
                    strokeWidth={sorot ? 1.8 : 2.6}
                    strokeDasharray={sorot ? '5 3' : undefined}
                  />
                  {x.no ? (
                    <T x={bx} y={by - 13} textAnchor="middle" fontSize={17} fontWeight="700" fill={warnaNo(x.jenis)}>
                      {x.no}
                    </T>
                  ) : (
                    <T x={bx} y={by - (x.tambahan ? 15 : 11)} textAnchor="middle" fontSize={10.5} fill={w.abu}>
                      {x.label}
                    </T>
                  )}
                  <T
                    x={bx}
                    y={by + (x.no ? 6 : x.tambahan ? 3 : 8)}
                    textAnchor="middle"
                    fontSize={panjang > 9 ? 11 : panjang > 7 ? 12.5 : 14.5}
                    fontWeight="700"
                    fill={w.fg}
                  >
                    {x.no ? x.nilai.toUpperCase() : x.nilai}
                  </T>
                  {x.no ? (
                    <T x={bx} y={by + 20} textAnchor="middle" fontSize={10.5} fill={w.abu}>
                      {x.label}
                    </T>
                  ) : null}
                  {x.tambahan ? (
                    <T x={bx} y={by + 18} textAnchor="middle" fontSize={9.5} fill={w.abu}>
                      {x.tambahan.length > 14 ? `${x.tambahan.slice(0, 13)}…` : x.tambahan}
                    </T>
                  ) : null}
                </Bulatan>
              );
            }
            const panjang = x.nilai.length;
            return (
              <Bulatan key={i}>
                <Circle cx={bx} cy={by} r={R_KECIL} fill={w.kartu} stroke={w.fg} strokeOpacity={terang ? 0.22 : 0.28} />
                <T
                  x={bx}
                  y={by - (x.tambahan ? 11 : 9)}
                  textAnchor="middle"
                  fontSize={x.no ? 11.5 : 8.5}
                  fontWeight={x.no ? '600' : '400'}
                  fill={x.no ? w.fg : w.abu}
                >
                  {x.no || x.label}
                </T>
                {x.no ? (
                  <T x={bx} y={by + 1.5} textAnchor="middle" fontSize={8.5} fill={w.abu}>
                    {x.label}
                  </T>
                ) : null}
                <T
                  x={bx}
                  y={by + (x.no ? 13.5 : x.tambahan ? 4 : 6)}
                  textAnchor="middle"
                  fontSize={panjang > 8 ? 9 : panjang > 6 ? 10 : 11}
                  fontWeight="700"
                  fill={w.fg}
                >
                  {x.nilai}
                </T>
                {x.tambahan ? (
                  <T x={bx} y={by + 15} textAnchor="middle" fontSize={8.5} fill={w.abu}>
                    {x.tambahan}
                  </T>
                ) : null}
              </Bulatan>
            );
          })}
        </Svg>
      </Animated.View>
    </View>
  );
});

function Bulatan({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
