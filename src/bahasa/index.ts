import { EN } from './en';

/**
 * Terjemahan sederhana: teks Indonesia adalah kuncinya, EN berisi padanan English.
 * Istilah Bali (wewaran, wuku, nama rahinan, sasih) tidak diterjemahkan.
 * Bahasa aktif diatur oleh PenyediaPengaturan sebelum anak-anaknya dirender.
 */
export type Bahasa = 'id' | 'en';

let aktif: Bahasa = 'id';
export function aturBahasa(b: Bahasa) {
  aktif = b;
}
export function bahasaAktif(): Bahasa {
  return aktif;
}

/** tr('Rahinan {n} hari lagi', { n: 3 }) */
export function tr(s: string, v?: Record<string, string | number>): string {
  let o = s;
  if (aktif === 'en') {
    if (s in EN) o = EN[s];
    else if (typeof globalThis !== 'undefined') ((globalThis as { __trHilang?: Set<string> }).__trHilang ??= new Set()).add(s);
  }
  if (v) for (const k in v) o = o.split(`{${k}}`).join(String(v[k]));
  return o;
}

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HARI_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const BULAN_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const BLN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BLN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Nama hari (0 = Minggu). */
export const namaHari = (i: number) => (aktif === 'en' ? HARI_EN : HARI_ID)[i];
/** Nama hari singkat 3 huruf. */
export const namaHariPendek = (i: number) => namaHari(i).slice(0, 3);
/** Nama bulan lengkap (0 = Januari). */
export const namaBulan = (i: number) => (aktif === 'en' ? BULAN_EN : BULAN_ID)[i];
/** Nama bulan singkat (0 = Jan). */
export const namaBulanPendek = (i: number) => (aktif === 'en' ? BLN_EN : BLN_ID)[i];
