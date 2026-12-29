import Svg, { Circle, Path } from 'react-native-svg';
import { useTema } from '@/tema';
import { tebalIkon } from './Ikon';

/**
 * 8 simbol kartu rahinan & notifikasi (keputusan pemilik 18 Des):
 * purnama = lingkaran putih (kuning di tema terang, 19 Des), tilem = lingkaran merah, rahinan = Ongkara Bali, hari raya utama = pajegan,
 * otonan = kue ulang tahun, piodalan = pura, libur nasional = kalender (seperti menu ☰), hari besar agama lain = bintang segi empat.
 */
export type JenisSimbol = 'purnama' | 'tilem' | 'rahinan' | 'hari-raya' | 'otonan' | 'piodalan' | 'libur' | 'agama';

/** Ongkara Bali (ᬑᬁ) dari font Noto Sans Balinese (SIL OFL), dijadikan path supaya tidak perlu memuat font. */
const ONGKARA = 'M314 694Q332 569 372.0 486.5Q412 404 473.0 363.5Q534 323 615 323Q703 323 768.5 373.0Q834 423 877.0 526.5Q920 630 938 793L871 812Q857 730 837.0 656.0Q817 582 787.5 524.0Q758 466 715.5 432.5Q673 399 613 399Q565 399 526.0 423.0Q487 447 456.0 497.0Q425 547 402.5 623.0Q380 699 365 803L314 754ZM306 -323Q306 -391 326.5 -441.0Q347 -491 386.0 -518.5Q425 -546 481 -546Q533 -546 568.5 -523.0Q604 -500 618 -456Q630 -503 663.5 -524.5Q697 -546 746 -546Q817 -546 862.0 -497.0Q907 -448 907 -339V-256H826V-346Q826 -415 801.0 -444.5Q776 -474 741 -474Q704 -474 680.0 -442.5Q656 -411 647 -349H578Q573 -411 549.5 -442.5Q526 -474 489 -474Q455 -474 432.5 -449.5Q410 -425 399.5 -387.5Q389 -350 389 -311Q389 -234 428.0 -168.5Q467 -103 529 -50L511 0H360L350 -40L358 -70H453L424 -50Q393 -85 366.0 -123.5Q339 -162 322.5 -211.0Q306 -260 306 -323ZM64 -337Q64 -444 103.5 -495.0Q143 -546 207 -546Q244 -546 270.0 -532.5Q296 -519 309 -504Q284 -444 267.5 -384.5Q251 -325 243.0 -274.0Q235 -223 235 -187Q235 -138 248.5 -113.0Q262 -88 289.5 -79.0Q317 -70 358 -70L368 -39L360 0Q293 0 247.0 -16.5Q201 -33 177.5 -72.5Q154 -112 154 -182Q154 -222 162.5 -276.0Q171 -330 188.5 -389.5Q206 -449 232 -503L247 -470Q237 -475 228.0 -476.5Q219 -478 212 -478Q175 -478 153.5 -439.0Q132 -400 121 -332ZM162 522Q162 418 215.0 327.0Q268 236 386 169Q437 140 495.0 114.5Q553 89 599 71Q668 44 712.5 12.0Q757 -20 782.0 -57.5Q807 -95 816.5 -140.0Q826 -185 826 -240V-262H907V-231Q907 -151 886.0 -92.5Q865 -34 825.5 9.5Q786 53 730.0 86.5Q674 120 604 149Q536 177 492.5 198.5Q449 220 418 240Q356 278 318.0 323.0Q280 368 262.5 419.0Q245 470 245 527Q245 583 262.5 625.5Q280 668 315 694L365 803Q301 793 255.5 754.0Q210 715 186.0 654.5Q162 594 162 522ZM393 -743 433 -771Q462 -727 485.0 -704.5Q508 -682 523 -681L508 -640Q508 -719 530.5 -760.0Q553 -801 599 -801Q646 -801 668.0 -760.0Q690 -719 691 -640L675 -681Q690 -682 712.5 -704.5Q735 -727 766 -772L807 -744Q746 -603 599 -603Q455 -603 393 -743ZM538 -682Q547 -675 562.0 -670.5Q577 -666 599 -666Q620 -666 635.5 -670.5Q651 -675 659 -682L638 -660Q638 -710 628.5 -731.0Q619 -752 599 -752Q579 -752 569.0 -731.0Q559 -710 559 -660ZM567 -774 577 -926H620L630 -774Z';

const KUE = 'M4 21h16M5 21v-7h14v7M8 14V11M12 14V11M16 14V11M8 8.5c0-1 1-1.5 0-3M12 8.5c0-1 1-1.5 0-3M16 8.5c0-1 1-1.5 0-3';
const PURA = 'M12 2l3 5H9zM7 7h10l2 4H5zM5 11h14v10H5zM10 21v-5h4v5';
const KALENDER = 'M3 5h18v16H3zM3 10h18M8 2v5M16 2v5M8 15h3';
const BINTANG = 'M12 1.5C12.9 8 16 11.1 22.5 12 16 12.9 12.9 16 12 22.5 11.1 16 8 12.9 1.5 12 8 11.1 11.1 8 12 1.5z';

export function Simbol({ jenis, ukuran = 18 }: { jenis: JenisSimbol; ukuran?: number }) {
  const { w, terang } = useTema();
  const merahTeks = terang ? w.merah : w.minggu;
  switch (jenis) {
    case 'purnama':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={9} fill={w.purnama} />
        </Svg>
      );
    case 'tilem':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={9} fill={w.merah} />
        </Svg>
      );
    case 'rahinan':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="-368 -926 1738 1738">
          <Path d={ONGKARA} fill={w.amber} />
        </Svg>
      );
    case 'hari-raya':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none">
          <Path d="M12 1.6v2.2" stroke={w.amber} strokeWidth={tebalIkon(ukuran)} strokeLinecap="round" />
          <Path d="M12 3.8c-1.3 0-2 1.1-2 2.2h4c0-1.1-.7-2.2-2-2.2z" fill={w.amber} stroke={w.amber} strokeWidth={1.2} />
          <Path
            d="M9.6 6h4.8l1.1 3.4H8.5zM8.5 9.4h7l1.1 3.4H7.4zM7.4 12.8h9.2l.9 3H6.5z"
            stroke={w.amber}
            strokeWidth={tebalIkon(ukuran)}
            strokeLinejoin="round"
          />
          <Path d="M5.5 15.8h13c0 1.7-2.9 2.6-6.5 2.6s-6.5-.9-6.5-2.6z" fill={w.amber} />
          <Path d="M10.2 18.4l-.8 2.8h5.2l-.8-2.8M8 21.2h8" stroke={w.amber} strokeWidth={tebalIkon(ukuran)} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'otonan':
    case 'piodalan':
    case 'libur':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none">
          <Path
            d={jenis === 'otonan' ? KUE : jenis === 'piodalan' ? PURA : KALENDER}
            stroke={jenis === 'piodalan' ? w.amber : merahTeks}
            strokeWidth={tebalIkon(ukuran)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'agama':
      return (
        <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24">
          <Path d={BINTANG} fill={w.fg2} />
        </Svg>
      );
  }
}

/** Libur yang merupakan hari besar agama/kepercayaan (bintang), selain libur nasional umum (kalender). */
const AGAMA = /isra|idul|maulid|muharam|hijri|yesus|paskah|natal|waisak|imlek|nyepi|kenaikan|wafat/i;
export function simbolLibur(nama: string): JenisSimbol {
  return AGAMA.test(nama) ? 'agama' : 'libur';
}

/** Simbol untuk satu nama acara (lembar penjelasan dan tempat lain yang hanya tahu nama + jenis). */
export function simbolNama(nama: string, jenis?: 'libur' | 'hari-raya' | 'rahinan'): JenisSimbol {
  if (jenis === 'libur') return simbolLibur(nama);
  if (/^Purnama/i.test(nama)) return 'purnama';
  if (/^Tilem/i.test(nama)) return 'tilem';
  if (jenis === 'hari-raya') return 'hari-raya';
  return 'rahinan';
}
