import type { Bahasa } from '../bahasa';
import { SANDYA_BAWAAN, type PengaturanSandya } from '../sandya/rencana';

/** Bentuk pengaturan dan nilai bawaannya (murni, tanpa React Native, supaya bisa dites). */
export type JenisPengingat =
  | 'Kajeng Kliwon'
  | 'Purnama'
  | 'Tilem'
  | 'Tumpek'
  | 'Buda Cemeng'
  | 'Anggara Kasih'
  | 'Hari raya besar'
  | 'Otonan dan odalan saya';

export const SEMUA_PENGINGAT: JenisPengingat[] = [
  'Kajeng Kliwon',
  'Purnama',
  'Tilem',
  'Tumpek',
  'Buda Cemeng',
  'Anggara Kasih',
  'Hari raya besar',
  'Otonan dan odalan saya',
];

/** Rahinan yang bisa dipilih satu per satu (otonan/odalan punya sakelar kategori sendiri: notifOtonan). */
export const PENGINGAT_RAHINAN = SEMUA_PENGINGAT.filter((j) => j !== 'Otonan dan odalan saya');

export interface Pengaturan {
  /** Pasang baru selalu Indonesia, tidak mengikuti bahasa HP (pemilik 25 Des); English dipilih di Pengaturan. */
  bahasa: Bahasa;
  tema: 'Gelap' | 'Terang';
  huruf: 'A' | 'A+' | 'A++';
  animasi: boolean;
  /** Efek suara pendek (klik roller, centang tersimpan). */
  efekSuara: boolean;
  /** Getar halus (roller wewaran, tumpukan kartu mengembang). */
  getarHalus: boolean;
  /** Titik kuning rahinan di bawah tanggal pada mode bulan. */
  indikatorRahinan: boolean;
  /** Titik merah (dan angka merah) libur nasional & cuti bersama pada mode bulan. */
  indikatorLibur: boolean;
  ejaan: 'Kliwon' | 'Keliwon';
  /** Notifikasi kategori rahinan (jenisnya dipilih di `pengingat`). */
  notifikasi: boolean;
  /** Notifikasi kategori otonan & piodalan yang disimpan. */
  notifOtonan: boolean;
  /** Notifikasi kategori libur nasional & cuti bersama. */
  notifLibur: boolean;
  pengingat: JenisPengingat[];
  waktuPengingat: 'H-1 18.00' | 'Hari H 06.00' | 'Keduanya';
  /** Penanda kapan petunjuk gestur terakhir diatur ulang. */
  petunjukUlang: number;
  /** Alarm Puja Tri Sandya (pagi, siang, sore) dan pemutarnya. */
  triSandya: PengaturanSandya;
}

export const BAWAAN: Pengaturan = {
  bahasa: 'id',
  tema: 'Gelap',
  huruf: 'A',
  animasi: true,
  efekSuara: true,
  getarHalus: true,
  indikatorRahinan: true,
  indikatorLibur: true,
  ejaan: 'Kliwon',
  notifikasi: true,
  notifOtonan: true,
  notifLibur: true,
  pengingat: ['Kajeng Kliwon', 'Purnama', 'Tilem', 'Hari raya besar', 'Otonan dan odalan saya'],
  waktuPengingat: 'H-1 18.00',
  petunjukUlang: 0,
  triSandya: SANDYA_BAWAAN,
};


/**
 * Pengaturan tersimpan dari versi lama: dulu otonan/odalan ikut daftar `pengingat`
 * dan belum ada sakelar kategori otonan & libur.
 */
export function pindahkanPengaturanLama(simpan: Record<string, unknown>): Partial<Pengaturan> {
  const o: Partial<Pengaturan> = {};
  if (typeof simpan.notifOtonan !== 'boolean')
    o.notifOtonan = Array.isArray(simpan.pengingat) ? simpan.pengingat.includes('Otonan dan odalan saya') : BAWAAN.notifOtonan;
  if (typeof simpan.notifLibur !== 'boolean') o.notifLibur = BAWAAN.notifLibur;
  return o;
}
