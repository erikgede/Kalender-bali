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

/** Tanggal-tanggal berikutnya untuk rahinan yang namanya memuat `kata` (tanpa beda huruf besar/kecil). */
export function cariRahinan(kata: string, dari: Tanggal, jumlah = 6, batasHari = 1100): { hari: HariBali; nama: string }[] {
  const q = kata.trim().toLowerCase();
  if (!q) return [];
  const n0 = nomorHari(dari);
  const hasil: { hari: HariBali; nama: string }[] = [];
  for (let k = 0; k < batasHari && hasil.length < jumlah; k++) {
    const h = hitungHari(dariNomorHari(n0 + k));
    for (const r of h.rahinan) {
      if (r.nama.toLowerCase().includes(q)) {
        hasil.push({ hari: h, nama: r.nama });
        break;
      }
    }
  }
  return hasil;
}

export function selisihHari(a: Tanggal, b: Tanggal): number {
  return nomorHari(b) - nomorHari(a);
}
