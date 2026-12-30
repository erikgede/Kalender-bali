import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { BIDANG_PANAH, CELAH, GARIS, KOTAK, PANJANG, PANJANG_GARIS, TITIK } from './jalur-panah';

const PathGerak = Animated.createAnimatedComponent(Path);

type P = { warna: string; ukuran?: number };

/** Ikon mode ring (di kenop sakelar dock): lingkaran bertitik. */
export function IkonHariIni({ warna, ukuran = 24, sepuluh }: P & { sepuluh: boolean }) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      {sepuluh ? (
        // Mode bubble: bulatan tengah + 4 bulatan kecil di sudut.
        <>
          <Circle cx={12} cy={12} r={5.4} stroke={warna} strokeWidth={1.7} fill="none" />
          {[
            [4, 4.5],
            [20, 4.5],
            [4, 19.5],
            [20, 19.5],
          ].map(([x, y]) => (
            <Circle key={`${x}${y}`} cx={x} cy={y} r={2.4} stroke={warna} strokeWidth={1.6} fill="none" />
          ))}
        </>
      ) : (
        <>
          <Circle cx={12} cy={12} r={9.5} stroke={warna} strokeWidth={1.8} fill="none" />
          <Circle cx={12} cy={12} r={2.8} fill={warna} />
        </>
      )}
    </Svg>
  );
}

export function IkonBulan({ warna, ukuran = 24 }: P) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Rect x={2} y={4} width={20} height={18} rx={3} stroke={warna} strokeWidth={1.8} fill="none" />
      <Path d="M2 9h20M7 1.5v5M17 1.5v5" stroke={warna} strokeWidth={1.8} />
    </Svg>
  );
}

export function IkonCari({ warna, ukuran = 24 }: P) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Circle cx={10} cy={10} r={7} stroke={warna} strokeWidth={1.8} fill="none" />
      <Path d="M15 15l7 7" stroke={warna} strokeWidth={1.8} />
    </Svg>
  );
}

export function IkonPengaturan({ warna, ukuran = 24 }: P) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Path
        d="M3 6h11M18 6h3M3 12h4M11 12h10M3 18h13M20 18h1"
        stroke={warna}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={16} cy={6} r={2.2} stroke={warna} strokeWidth={1.8} fill="none" />
      <Circle cx={9} cy={12} r={2.2} stroke={warna} strokeWidth={1.8} fill="none" />
      <Circle cx={18} cy={18} r={2.2} stroke={warna} strokeWidth={1.8} fill="none" />
    </Svg>
  );
}

export function IkonMenu({ warna }: P) {
  return (
    <Svg width={28} height={22} viewBox="0 0 28 22">
      <Path d="M1 2h26M1 11h26M1 20h26" stroke={warna} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function IkonTambah({ warna }: P) {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26">
      <Path d="M13 1v24M1 13h24" stroke={warna} strokeWidth={2} fill="none" />
    </Svg>
  );
}

/**
 * Kembali ke hari ini (pemilik 30 Des): kalender kecil berisi tanggal hari ini. Kotak & angka tetap ukurannya di kedua
 * keadaan. Tanpa `putar` = garis tertutup (sedang di hari ini); dengan `putar` (0..1) = garis kotak menjadi panah yang
 * memutar sekali, mulai dan berhenti di sisi kiri.
 */
export function IkonKembaliHariIni({ warna, ukuran = 36, tanggal, putar }: P & { tanggal: number; putar?: Animated.Value }) {
  const s = ukuran / BIDANG_PANAH;
  const ikut = (f: (t: (typeof TITIK)[number]) => number | string) =>
    putar!.interpolate({ inputRange: TITIK.map((t) => t.s / PANJANG), outputRange: TITIK.map(f) as number[] });
  const kotak = { x: KOTAK.x, y: KOTAK.y, width: KOTAK.w, height: KOTAK.h, rx: KOTAK.r, stroke: warna, strokeWidth: 2.6, fill: 'none' };
  return (
    <View style={{ width: ukuran, height: ukuran }}>
      {putar && (
        // Jejak samar kotak, hanya selama panah masih berjalan.
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: putar.interpolate({ inputRange: [0, 0.92, 1], outputRange: [0.22, 0.22, 0] }) }]}>
          <Svg width={ukuran} height={ukuran} viewBox="0 0 36 36">
            <Rect {...kotak} />
          </Svg>
        </Animated.View>
      )}
      <Svg width={ukuran} height={ukuran} viewBox="0 0 36 36">
        {putar ? (
          <PathGerak
            d={GARIS}
            stroke={warna}
            strokeWidth={2.6}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={[PANJANG_GARIS, 999]}
            // +3: ujung bulat garis ikut tersembunyi sebelum panah melewati ekor.
            strokeDashoffset={putar.interpolate({
              inputRange: [0, CELAH / PANJANG, CELAH / PANJANG + 0.001, 1],
              outputRange: [PANJANG_GARIS + 3, PANJANG_GARIS + 3, PANJANG_GARIS, 0],
            })}
          />
        ) : (
          <Rect {...kotak} />
        )}
        <Path d="M12.6 4v5M23.4 4v5" stroke={warna} strokeWidth={2.6} strokeLinecap="round" />
        <SvgText x={18.8} y={24.4} fontSize={11.3} fontWeight="700" fill={warna} textAnchor="middle">
          {String(tanggal)}
        </SvgText>
      </Svg>
      {putar && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: ikut((t) => (t.x - 18) * s) },
                { translateY: ikut((t) => (t.y - 18) * s) },
                { rotate: ikut((t) => `${t.a}deg`) },
              ],
            },
          ]}
        >
          <Svg width={ukuran} height={ukuran} viewBox="0 0 36 36">
            <Path d="M23.8 18 18 14.5v7z" fill={warna} stroke={warna} strokeWidth={1.2} strokeLinejoin="round" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

export function IkonPanah({ warna, arah, tinggi = 32 }: P & { arah: 'kiri' | 'kanan'; tinggi?: number }) {
  return (
    <Svg width={(tinggi * 10) / 32} height={tinggi} viewBox="0 0 10 32">
      <Path
        d={arah === 'kiri' ? 'M8 2L2 16l6 14' : 'M2 2l6 14-6 14'}
        stroke={warna}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IkonLonceng({ warna, ukuran = 12 }: P) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Path
        d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"
        stroke={warna}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Ikon garis sederhana dari satu path SVG (viewBox 24). */
export function IkonGaris({ d, warna, ukuran = 20 }: P & { d: string }) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Path d={d} stroke={warna} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Tangan menunjuk (petunjuk ketuk / geser). */
export function IkonTangan({ warna }: { warna: string }) {
  return (
    <Svg width={20} height={22} viewBox="0 0 20 22">
      <Path
        d="M7 11V3.5a1.6 1.6 0 0 1 3.2 0V10M10.2 9V8a1.6 1.6 0 0 1 3.2 0v2M13.4 10a1.6 1.6 0 0 1 3.2 0v4.5c0 3.6-2.4 6.5-6 6.5-2.3 0-3.8-1-5-2.8L2.6 13.5a1.5 1.5 0 0 1 2.4-1.8L7 14"
        stroke={warna}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const PATH = {
  lonceng: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  matahari: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  suara: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  bulan: 'M12 3a9 9 0 1 0 9 9A7 7 0 0 1 12 3z',
  kalender: 'M3 5h18v16H3zM3 10h18M8 2v5M16 2v5M8 15h3',
  kue: 'M4 21h16M5 21v-7h14v7M8 14V11M12 14V11M16 14V11M8 8.5c0-1 1-1.5 0-3M12 8.5c0-1 1-1.5 0-3M16 8.5c0-1 1-1.5 0-3',
  pura: 'M12 2l3 5H9zM7 7h10l2 4H5zM5 11h14v10H5zM10 21v-5h4v5',
  buku: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h6',
  tanya: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',
  pesan: 'M4 5h16v11H9l-5 4z',
  hati: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5',
  silang: 'M5 5l14 14M19 5L5 19',
  kembali: 'M15 4l-8 8 8 8',
  rumah: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
} as const;
