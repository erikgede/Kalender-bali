import { hitungHari, type HariBali } from './hari';
import { indeksPawukon } from './pawukon';
import { dariNomorHari, nomorHari, type Tanggal } from './tanggal';

/** Indeks pawukon dari saptawara (0 = Redite) dan wuku (0 = Sinta). Pancawara ikut otomatis. */
export function indeksDari(saptawara: number, wuku: number): number {
  return wuku * 7 + saptawara;
}

/** `jumlah` tanggal berikutnya (mulai `dari`, termasuk hari itu) dengan indeks pawukon tertentu. */
export function tanggalBerikutnya(dari: Tanggal, indeks: number, jumlah = 3): Tanggal[] {
  const n0 = nomorHari(dari);
  const selisih = (((indeks - indeksPawukon(n0)) % 210) + 210) % 210;
  return Array.from({ length: jumlah }, (_, k) => dariNomorHari(n0 + selisih + 210 * k));
}

/** Semua hari yang memiliki rahinan dalam rentang [awal, awal + jumlahHari). */
export function hariRahinan(awal: Tanggal, jumlahHari: number): HariBali[] {
  const n0 = nomorHari(awal);
  const hasil: HariBali[] = [];
  for (let k = 0; k < jumlahHari; k++) {
    const h = hitungHari(dariNomorHari(n0 + k));
    if (h.rahinan.length) hasil.push(h);
  }
  return hasil;
}

/**
 * Tanggal-tanggal berikutnya untuk rahinan yang namanya memuat `kata` (tanpa beda huruf besar/kecil).
 * Bila ada rahinan yang namanya persis `kata` (mis. "Galungan"), hanya itu yang diambil, supaya
 * rangkaiannya (Penampahan Galungan, Umanis Galungan) tidak menutupi hari rayanya.
 */
/** Sebutan daerah untuk rahinan yang sama (masukan reviewer 18 Des): dicari sebagai nama di mesin. */
const SEBUTAN: [RegExp, string][] = [
  [/\b(uduh|bubuh|pengarah|pengatag)\b/g, 'wariga'],
  [/\bkandang\b/g, 'uye'],
  [/\btulu\b/g, 'tolu'],
  [/\bshri\b/g, 'sri'],
  [/\b(pemelastali|watu ?gunung runtuh)\b/g, 'pamelastali'],
];

export function cariRahinan(
  kata: string,
  dari: Tanggal,
  jumlah = 6,
  batasHari = 1100,
): { hari: HariBali; nama: string }[] {
  let q = kata.trim().toLowerCase();
  if (!q) return [];
  for (const [pola, nama] of SEBUTAN) q = q.replace(pola, nama);
  const cari = (cocok: (nama: string) => boolean) => {
    const n0 = nomorHari(dari);
    const hasil: { hari: HariBali; nama: string }[] = [];
    for (let k = 0; k < batasHari && hasil.length < jumlah; k++) {
      const h = hitungHari(dariNomorHari(n0 + k));
      const r = h.rahinan.find((x) => cocok(x.nama.toLowerCase()));
      if (r) hasil.push({ hari: h, nama: r.nama });
    }
    return hasil;
  };
  const persis = cari((n) => n === q);
  return persis.length ? persis : cari((n) => n.includes(q));
}

export function selisihHari(a: Tanggal, b: Tanggal): number {
  return nomorHari(b) - nomorHari(a);
}

/** Pilihan wewaran kelahiran; null = tidak ingat. 0-based seperti SAPTAWARA, PANCAWARA, WUKU. */
export interface PilihanWewaran {
  sapta: number | null;
  panca: number | null;
  wuku: number | null;
}

/**
 * Semua indeks pawukon (0–209) yang cocok dengan wewaran yang diingat.
 * Mis. hanya Saptawara + Pancawara (Anggara Kasih) = 6 kemungkinan, satu tiap 35 hari.
 */
export function indeksCocok(p: PilihanWewaran): number[] {
  const hasil: number[] = [];
  for (let i = 0; i < 210; i++) {
    if (p.sapta !== null && i % 7 !== p.sapta) continue;
    if (p.panca !== null && (i + 1) % 5 !== p.panca) continue;
    if (p.wuku !== null && Math.floor(i / 7) !== p.wuku) continue;
    hasil.push(i);
  }
  return hasil;
}

/** Tanggal-tanggal dalam satu tahun Masehi yang indeks pawukonnya termasuk `indeks` (1–2 per indeks per tahun). */
export function tanggalDalamTahun(tahun: number, indeks: number[]): Tanggal[] {
  const awal = nomorHari({ tahun, bulan: 1, hari: 1 });
  const akhir = nomorHari({ tahun: tahun + 1, bulan: 1, hari: 1 });
  const cocok = new Set(indeks);
  const hasil: Tanggal[] = [];
  for (let n = awal; n < akhir; n++) if (cocok.has(indeksPawukon(n))) hasil.push(dariNomorHari(n));
  return hasil;
}
