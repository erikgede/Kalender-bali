import { NYEPI, PURNAMA, TAHUN_TERVERIFIKASI, TILEM } from './data/purnama-tilem';
import { dariKunci, keKunci, nomorHari, dariNomorHari, type Tanggal } from './tanggal';

/**
 * Penanggal/pangelong dihitung dengan pola pengalantaka: 63 hari = 64 tithi, jadi setiap 63 hari satu hari memuat dua
 * tithi (ngunaratri).
 * - Sejak 6 Jan 2000: Eka Sungsang ke Paing. Fase (51) dan geseran (24) cocok dengan seluruh tabel Purnama-Tilem
 *   2026–2027 dan kalenderbali.org 2000–2033.
 * - Sebelum 6 Jan 2000: Eka Sungsang ke Pon (ngunaratri sehari lebih lambat, satu tithi di belakang), cocok dengan
 *   kalenderbali.org 1950 & 1980. Pada 6 Jan 2000 sendiri ada satu hari berisi dua tithi (Pangelong 14 + Tilem).
 *
 * Nama sasih dihitung bulan demi bulan dari acuan Nyepi 8 Mar 2027 (Kadasa, Saka 1949), dengan bulan sisipan (nampih)
 * menurut tahun Saka mod 19:
 * - di luar masa Sasih Kesinambungan: 0, 6, 11 = nampih Desta (kecuali Saka 1925); 3, 8, 14, 16 = nampih Sada.
 *   Sebelum Saka 1914 disebut Mala (Malamasa), sesudahnya nampih.
 * - Sasih Kesinambungan (Kawolu Saka 1914 s/d Kawolu Saka 1924, kira-kira 1993–2002): 2, 10 = Desta; 4 = Katiga;
 *   7 = Kasa; 13 = Kadasa; 15 = Karo; 18 = Sada.
 * Aturan ini sama dengan pustaka sumber terbuka balinese-date-js-lib (peradnya, Apache-2.0), yang dibaca sebagai rujukan.
 * Tabel resmi (data/purnama-tilem.ts) tetap menang untuk tahun terverifikasi.
 */
const AWAL_PAING = 10962; // 2000-01-06

/** Jumlah tithi kumulatif pada akhir hari ke-n (sejak 1970-01-01). Kelipatan 30 = Tilem. */
export function tithiAkhirHari(n: number): number {
  return n >= AWAL_PAING ? n + Math.floor((n + 51) / 63) + 24 : n + Math.floor((n + 50) / 63) + 23;
}

function mod(a: number, b: number) {
  return ((a % b) + b) % b;
}

/** Urutan sasih dalam setahun Saka (Kadasa = awal tahun, sehari sesudah Tilem Kasanga = Nyepi). */
export const URUTAN_SASIH = [
  'Kadasa', 'Desta', 'Sada', 'Kasa', 'Karo', 'Katiga', 'Kapat', 'Kalima', 'Kanem', 'Kapitu', 'Kawolu', 'Kasanga',
] as const;
type NamaSasih = (typeof URUTAN_SASIH)[number];

/** Nomor bulan (tithi 30k+1 .. 30k+30 = bulan k) untuk hari ke-n. Hari Tilem ngunaratri tetap milik bulan yang berakhir. */
function bulanKe(n: number): number {
  return Math.floor(tithiAkhirHari(n - 1) / 30);
}

/** Hari pertama bulan ke-k (sehari sesudah Tilem bulan k-1). */
function awalBulan(k: number): number {
  // tithiAkhirHari(n) ≈ n * 64/63 + konstanta; tebak lalu geser.
  let n = Math.floor(((30 * k - 24) * 63) / 64);
  while (bulanKe(n) >= k) n -= 1;
  while (bulanKe(n) < k) n += 1;
  return n;
}

function adaNampih(saka: number, sasih: NamaSasih, kesinambungan: boolean): boolean {
  const r = mod(saka, 19);
  if (!kesinambungan) {
    if (sasih === 'Desta') return (r === 0 || r === 6 || r === 11) && saka !== 1925;
    if (sasih === 'Sada') return r === 3 || r === 8 || r === 14 || r === 16;
    return false;
  }
  switch (sasih) {
    case 'Desta': return r === 2 || r === 10;
    case 'Katiga': return r === 4;
    case 'Kasa': return r === 7;
    case 'Kadasa': return r === 13;
    case 'Karo': return r === 15;
    case 'Sada': return r === 18;
    default: return false;
  }
}

interface Bulan {
  sasih: NamaSasih;
  nampih: boolean;
  saka: number;
}

const ACUAN_NYEPI = 20885; // 2027-03-08, hari pertama Kadasa Saka 1949
const BATAS_AWAL = -7670; // 1949-01-01
const BATAS_AKHIR = 48576; // 2102-12-31
let tabelBulan: { k0: number; isi: Bulan[] } | null = null;

function tabel() {
  if (tabelBulan) return tabelBulan;
  const kAcuan = bulanKe(ACUAN_NYEPI);
  const kAwal = bulanKe(BATAS_AWAL);
  const kAkhir = bulanKe(BATAS_AKHIR);
  const isi: Bulan[] = new Array(kAkhir - kAwal + 1);
  const i = (k: number) => URUTAN_SASIH.indexOf(isi[k - kAwal].sasih);
  isi[kAcuan - kAwal] = { sasih: 'Kadasa', nampih: false, saka: 1949 };

  // Maju.
  let saka = 1949;
  let kesinambungan = false;
  let tunda = adaNampih(saka, 'Kadasa', kesinambungan);
  for (let k = kAcuan + 1; k <= kAkhir; k++) {
    const lalu = isi[k - 1 - kAwal];
    if (tunda) {
      isi[k - kAwal] = { sasih: lalu.sasih, nampih: true, saka };
      tunda = false;
      continue;
    }
    const sasih = URUTAN_SASIH[(i(k - 1) + 1) % 12];
    if (sasih === 'Kadasa') saka += 1;
    if (sasih === 'Kawolu' && saka === 1914) kesinambungan = true;
    if (sasih === 'Kawolu' && saka === 1924) kesinambungan = false;
    isi[k - kAwal] = { sasih, nampih: false, saka };
    tunda = adaNampih(saka, sasih, kesinambungan);
  }

  // Mundur. hitung: 0 = biasa, 1 = baru bertemu bulan nampih (bulan kedua), 2 = bulan pertama dari pasangan itu.
  saka = 1949;
  kesinambungan = false;
  let hitung = 0;
  let sasih: NamaSasih = 'Kadasa';
  for (let k = kAcuan - 1; k >= kAwal; k--) {
    if (hitung !== 1) {
      hitung = 0;
      sasih = URUTAN_SASIH[(URUTAN_SASIH.indexOf(sasih) + 11) % 12];
      if (sasih === 'Kasanga') saka -= 1;
    }
    if (sasih === 'Kapitu' && saka === 1914) kesinambungan = false;
    if (sasih === 'Kapitu' && saka === 1924) kesinambungan = true;
    if (adaNampih(saka, sasih, kesinambungan)) hitung += 1;
    isi[k - kAwal] = { sasih, nampih: hitung === 1, saka };
  }
  tabelBulan = { k0: kAwal, isi };
  return tabelBulan;
}

function infoBulan(k: number): Bulan {
  const t = tabel();
  const b = t.isi[k - t.k0];
  if (b) return b;
  // Di luar 1949–2102: perkiraan sederhana 12 bulan per tahun tanpa nampih.
  const kAcuan = bulanKe(ACUAN_NYEPI);
  const d = k - kAcuan;
  return { sasih: URUTAN_SASIH[mod(d, 12)], nampih: false, saka: 1949 + Math.floor(d / 12) };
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
  const tAwal = tithiAkhirHari(n - 1) + 1;
  const tAkhir = tithiAkhirHari(n);
  const k = bulanKe(n);
  const b = infoBulan(k);
  let sasih: string = b.sasih;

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
    const tabelResmi = PURNAMA[kunci] ?? TILEM[kunci];
    if (tabelResmi) sasih = tabelResmi;
  }

  return {
    sasih,
    nampih: b.nampih,
    penanggal: penanggal.length ? penanggal : undefined,
    pangelong: pangelong.length ? pangelong : undefined,
    purnama,
    tilem,
    tahunSaka: b.saka,
    nyepi: b.sasih === 'Kadasa' && !b.nampih && n === awalBulan(k),
    ngunaratri: tAkhir - tAwal >= 1,
    perkiraan: !verified,
  };
}

/** Tanggal Nyepi (hari pertama Kadasa) untuk tahun Masehi tertentu. */
export function tanggalNyepi(tahun: number): Tanggal {
  const tabelResmi = Object.keys(NYEPI).find((k) => k.startsWith(`${tahun}-`));
  if (tabelResmi) return dariKunci(tabelResmi)!;
  // Kadasa (bukan nampih) Saka = tahun - 78.
  const kTebak = bulanKe(nomorHari({ tahun, bulan: 3, hari: 20 }));
  for (let k = kTebak - 2; k <= kTebak + 2; k++) {
    const b = infoBulan(k);
    if (b.sasih === 'Kadasa' && !b.nampih && b.saka === tahun - 78) return dariNomorHari(awalBulan(k));
  }
  return dariNomorHari(awalBulan(kTebak));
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
