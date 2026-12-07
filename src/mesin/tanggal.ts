/** Tanggal sipil (Masehi) tanpa jam dan tanpa zona waktu. Bulan 1–12. */
export interface Tanggal {
  tahun: number;
  bulan: number;
  hari: number;
}

const MS_HARI = 86_400_000;

/** Nomor hari sejak 1970-01-01 (bisa negatif). Dasar semua hitungan. */
export function nomorHari(t: Tanggal): number {
  return Math.floor(Date.UTC(t.tahun, t.bulan - 1, t.hari) / MS_HARI);
}

export function dariNomorHari(n: number): Tanggal {
  const d = new Date(n * MS_HARI);
  return { tahun: d.getUTCFullYear(), bulan: d.getUTCMonth() + 1, hari: d.getUTCDate() };
}

export function tambahHari(t: Tanggal, k: number): Tanggal {
  return dariNomorHari(nomorHari(t) + k);
}

/** 0 = Minggu … 6 = Sabtu. */
export function hariDalamMinggu(t: Tanggal): number {
  return (((nomorHari(t) + 4) % 7) + 7) % 7; // 1970-01-01 = Kamis
}

export function keKunci(t: Tanggal): string {
  return `${t.tahun}-${String(t.bulan).padStart(2, '0')}-${String(t.hari).padStart(2, '0')}`;
}

export function dariKunci(s: string): Tanggal | null {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s.trim());
  if (!m) return null;
  const t = { tahun: +m[1], bulan: +m[2], hari: +m[3] };
  const balik = dariNomorHari(nomorHari(t));
  return balik.bulan === t.bulan && balik.hari === t.hari ? t : null;
}

/** Tanggal hari ini menurut jam perangkat. */
export function hariIni(sekarang: Date = new Date()): Tanggal {
  return { tahun: sekarang.getFullYear(), bulan: sekarang.getMonth() + 1, hari: sekarang.getDate() };
}

export function jumlahHariBulan(tahun: number, bulan: number): number {
  return new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
}

export function samaTanggal(a: Tanggal, b: Tanggal): boolean {
  return a.tahun === b.tahun && a.bulan === b.bulan && a.hari === b.hari;
}
