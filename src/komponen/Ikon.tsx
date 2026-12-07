import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { warna: string; ukuran?: number };

/** Ikon tab Hari ini: titik = mode 3 ring, tiga lingkaran = mode 10 ring. */
export function IkonHariIni({ warna, ukuran = 24, sepuluh }: P & { sepuluh: boolean }) {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9.5} stroke={warna} strokeWidth={1.8} fill="none" />
      {sepuluh ? (
        <>
          <Circle cx={12} cy={12} r={6.2} stroke={warna} strokeWidth={1.6} fill="none" />
          <Circle cx={12} cy={12} r={2.9} stroke={warna} strokeWidth={1.6} fill="none" />
        </>
      ) : (
        <Circle cx={12} cy={12} r={2.8} fill={warna} />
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
