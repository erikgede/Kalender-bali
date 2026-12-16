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

export interface Pengaturan {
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
  notifikasi: boolean;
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
  pengingat: ['Kajeng Kliwon', 'Purnama', 'Tilem', 'Hari raya besar', 'Otonan dan odalan saya'],
  waktuPengingat: 'H-1 18.00',
  petunjukUlang: 0,
  triSandya: SANDYA_BAWAAN,
};

