import { NYEPI, PURNAMA, TAHUN_TERVERIFIKASI, TILEM } from './data/purnama-tilem';
import { keKunci, nomorHari, dariNomorHari, type Tanggal } from './tanggal';

/**
 * Penanggal/pangelong dihitung dengan pola pengalantaka: 63 hari = 64 tithi, jadi setiap 63 hari
 * satu hari memuat dua tithi (ngunaratri). Fase (51) dan geseran (24) dicari dari tabel Purnama-Tilem
 * 2026–2027 (cocok untuk semua 50 tanggal, satu-satunya solusi) dan juga cocok dengan Nyepi 2010–2027.
 *
 * Nama sasih dan nampih di luar tahun terverifikasi masih PERKIRAAN: Kadasa dimulai sesudah Tilem
 * yang jatuh 2–31 Maret, dan tahun dengan 13 bulan diberi nampih Desta. Tabel resmi selalu menang.
 */
const FASE_NGUNARATRI = 51;
const GESERAN_TITHI = 24;

/** Jumlah tithi kumulatif pada akhir hari ke-n (sejak 1970-01-01). Kelipatan 30 = Tilem. */
export function tithiAkhirHari(n: number): number {
  return n + Math.floor((n + FASE_NGUNARATRI) / 63) + GESERAN_TITHI;
}

function mod(a: number, b: number) {
  return ((a % b) + b) % b;
}

function adaTithi(n: number, sisa: number): boolean {
  for (let t = tithiAkhirHari(n - 1) + 1; t <= tithiAkhirHari(n); t++) if (mod(t, 30) === sisa) return true;
  return false;
}

export const URUTAN_SASIH = [
  'Kadasa', 'Desta', 'Sada', 'Kasa', 'Karo', 'Katiga', 'Kapat', 'Kalima', 'Kanem', 'Kapitu', 'Kawolu', 'Kasanga',
] as const;

/** Nomor hari Tilem Kasanga untuk Tahun Baru Saka yang jatuh pada tahun Masehi `tahun`. */
function tilemKasanga(tahun: number): number {
  const tabel = Object.entries(NYEPI).find(([k]) => k.startsWith(`${tahun}-`));
  if (tabel) {
    const [y, m, d] = tabel[0].split('-').map(Number);
    return nomorHari({ tahun: y, bulan: m, hari: d }) - 1;
  }
  const awal = nomorHari({ tahun, bulan: 3, hari: 2 });
  for (let n = awal; n < awal + 31; n++) if (adaTithi(n, 0)) return n;
  return awal; // tak terjadi: selalu ada Tilem dalam 30 hari
}

export interface InfoSasih {
  /** Nama sasih, mis. "Kadasa". Bila nampih, `nampih` = true. */
  sasih: string;
  nampih: boolean;
  /** 1–15 */
  penanggal?: number[];
  /** 1–15 */
  pangelong?: number[];
  purnama: boolean;
  tilem: boolean;
  /** Tahun Saka (berganti sehari sesudah Tilem Kasanga, yaitu saat Nyepi). */
  tahunSaka: number;
  nyepi: boolean;
  /** Hari ini memuat dua tithi. */
  ngunaratri: boolean;
  /** true bila tahun ini belum ada di tabel terverifikasi. */
  perkiraan: boolean;
}

export function hitungSasih(t: Tanggal): InfoSasih {
  const n = nomorHari(t);
  const kunci = keKunci(t);
  let tahunBaru = t.tahun;
  let awal = tilemKasanga(tahunBaru);
  if (n <= awal) {
    tahunBaru -= 1;
    awal = tilemKasanga(tahunBaru);
  }
  const akhir = tilemKasanga(tahunBaru + 1);
  const t0 = tithiAkhirHari(awal);
  const jumlahBulan = Math.round((tithiAkhirHari(akhir) - t0) / 30);
  const tAwal = tithiAkhirHari(n - 1) + 1;
  const tAkhir = tithiAkhirHari(n);
  const ke = Math.floor((tAkhir - 1 - t0) / 30);

  let sasih: string;
  let nampih = false;
  if (jumlahBulan >= 13) {
    // Perkiraan: bulan sisipan = Desta kedua.
    if (ke <= 1) sasih = URUTAN_SASIH[ke];
    else if (ke === 2) {
      sasih = 'Desta';
      nampih = true;
    } else sasih = URUTAN_SASIH[Math.min(ke - 1, 11)];
  } else sasih = URUTAN_SASIH[Math.min(ke, 11)];

  const penanggal: number[] = [];
  const pangelong: number[] = [];
  for (let x = tAwal; x <= tAkhir; x++) {
    const di = mod(x - 1, 30) + 1; // 1..30
    if (di <= 15) penanggal.push(di);
    else pangelong.push(di - 15);
  }

  const verified = (TAHUN_TERVERIFIKASI as readonly number[]).includes(t.tahun);
  let purnama = penanggal.includes(15);
  let tilem = pangelong.includes(15);
  if (verified) {
    purnama = kunci in PURNAMA;
    tilem = kunci in TILEM;
    const tabel = PURNAMA[kunci] ?? TILEM[kunci];
    if (tabel) sasih = tabel;
  }

  return {
    sasih,
    nampih,
    penanggal: penanggal.length ? penanggal : undefined,
    pangelong: pangelong.length ? pangelong : undefined,
    purnama,
    tilem,
    tahunSaka: tahunBaru - 78,
    nyepi: n === awal + 1,
    ngunaratri: tAkhir - tAwal >= 1,
    perkiraan: !verified,
  };
}

/** Tanggal Nyepi untuk tahun Masehi tertentu. */
export function tanggalNyepi(tahun: number): Tanggal {
  return dariNomorHari(tilemKasanga(tahun) + 1);
}

/**
 * Teks penanggal/pangelong untuk satu hari, mis. "Penanggal 2" atau "Pangelong 14"; hari Purnama/Tilem
 * cukup "Purnama"/"Tilem". Hari ngunaratri (dua tithi) menulis kedua angka seperti kalender cetak, supaya hitungan
 * tidak tampak melompat (keputusan pemilik 15 Des; m.kalenderbali.org hanya angka terakhir):
 * 15 Des 2026 = Penanggal 6/7, 24 Agu 2027 = Pangelong 7/8, 28 Des 2027 = Tilem.
 */
export function teksPenanggal(s: InfoSasih): string {
  if (s.purnama) return 'Purnama';
  if (s.tilem) return 'Tilem';
  // Bila satu hari memuat pangelong 15 dan penanggal 1, urutan tithinya pangelong dulu.
  const pen = s.penanggal ?? [];
  const pang = s.pangelong ?? [];
  const penanggalTerakhir = pen.length > 0 && (!pang.length || pang.includes(15));
  if (penanggalTerakhir) return `Penanggal ${pen.join('/')}`;
  if (pang.length) return `Pangelong ${pang.join('/')}`;
  return '';
}
