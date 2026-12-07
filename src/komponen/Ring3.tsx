import { memo } from 'react';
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
            <SvgText
              x={cx}
              y={cy + r + ukuran * 0.36}
              fill={isi}
              fontSize={ukuran}
              fontWeight="700"
              textAnchor="middle"
            >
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
    if (k === 0) continue; // jam 12 dibiarkan kosong (tempat penanda menit)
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
}

/** Beranda 3 ring: Saptawara (luar, kuning), Pancawara (tengah, putih), Triwara (dalam, merah). */
export const Ring3 = memo(function Ring3({ lebar, saptawara, pancawara, triwara, wuku }: Props) {
  const s = lebar / BIDANG.lebar;
  const t = useTema();
  const w = t.w;
  return (
    <Svg
      width={lebar}
      height={BIDANG.tinggi * s}
      viewBox={`0 0 ${BIDANG.lebar} ${BIDANG.tinggi}`}
      accessibilityLabel={`Triwara ${triwara}, Pancawara ${pancawara}, Saptawara ${saptawara}, wuku ${wuku}`}
    >
      <Skala besarW={t.terang ? '#8E8E93' : '#9A9A9A'} kecilW={t.terang ? '#C7C7CC' : '#3C3C3C'} />
      <Circle cx={cx} cy={cy} r={150} stroke={w.kuning} strokeWidth={34} fill="none" />
      <Circle cx={cx} cy={cy} r={114} stroke={w.ringPutih} strokeWidth={30} fill="none" />
      <Circle cx={cx} cy={cy} r={82} stroke={w.merah} strokeWidth={26} fill="none" />
      <TeksMelengkung teks={saptawara} r={150} ukuran={18} isi={w.gelapTeks} />
      <TeksMelengkung teks={pancawara} r={114} ukuran={15} isi={w.gelapTeks} />
      <TeksMelengkung teks={triwara} r={82} ukuran={13.5} isi="#FFFFFF" />
      <TeksMelengkung teks={`Wuku ${wuku}`} r={207} ukuran={12} isi={w.fg2} />
    </Svg>
  );
});
