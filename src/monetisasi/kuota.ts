/**
 * Hitungan kuota gratis (logika murni, tanpa penyimpanan, supaya mudah dites).
 */

/** Catatan pencarian otonan hari ini: tanggal lokal (YYYY-MM-DD) + tanggal lahir yang sudah dicari. */
export interface CatatanCari {
  hari: string;
  lahir: string[];
}

export const CATATAN_KOSONG: CatatanCari = { hari: '', lahir: [] };

/** Catatan untuk hari ini (catatan hari lain dianggap kosong: kuota mulai lagi tiap hari). */
export function catatanHariIni(c: CatatanCari | null | undefined, hari: string): CatatanCari {
  return c && c.hari === hari ? c : { hari, lahir: [] };
}

export type HasilCari = 'sudah' | 'gratis' | 'perluIklan';

/**
 * Apakah mencari tanggal lahir `lahir` hari ini masih gratis.
 * Tanggal yang sama dicari ulang di hari yang sama tidak dihitung lagi.
 */
export function cekCari(c: CatatanCari, lahir: string, batas: number): HasilCari {
  if (c.lahir.includes(lahir)) return 'sudah';
  return c.lahir.length < batas ? 'gratis' : 'perluIklan';
}

export function catatCari(c: CatatanCari, lahir: string): CatatanCari {
  return c.lahir.includes(lahir) ? c : { hari: c.hari, lahir: [...c.lahir, lahir] };
}

/** Simpan otonan/odalan berikutnya masih gratis bila jumlah tersimpan jenis itu di bawah batas. */
export function bolehSimpanGratis(jumlah: number, batas: number): boolean {
  return jumlah < batas;
}
