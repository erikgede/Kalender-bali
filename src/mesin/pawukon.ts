import { nomorHari, type Tanggal } from './tanggal';

export const WUKU = [
  'Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang',
  'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan',
  'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung',
] as const;

/** Bhatara wuku. Menunggu cek pakar wariga. */
export const BHATARA = [
  'Yama', 'Mahadewa', 'Mahayekti', 'Langsur', 'Bayu', 'Candra', 'Asmara', 'Maharesi', 'Sambu', 'Gana',
  'Kamajaya', 'Indra', 'Kala', 'Brahma', 'Guritna', 'Tantra', 'Wisnu', 'Suranggana', 'Siwa', 'Basuki',
  'Sakri', 'Kuwera', 'Citragotra', 'Bisma', 'Durga', 'Singajanma', 'Sri', 'Sadana', 'Sakri', 'Antaboga',
] as const;

export const INGKEL = ['Wong', 'Sato', 'Mina', 'Manuk', 'Taru', 'Buku'] as const;

export const SAPTAWARA = ['Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara'] as const;
export const URIP_SAPTAWARA = [5, 4, 3, 7, 8, 6, 9] as const;
export const PANCAWARA = ['Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon'] as const;
export const URIP_PANCAWARA = [5, 9, 7, 4, 8] as const;
export const TRIWARA = ['Pasah', 'Beteng', 'Kajeng'] as const;
export const CATURWARA = ['Sri', 'Laba', 'Jaya', 'Mandala'] as const;
export const SADWARA = ['Tungleh', 'Aryang', 'Urukung', 'Paniron', 'Was', 'Maulu'] as const;
export const ASTAWARA = ['Sri', 'Indra', 'Guru', 'Yama', 'Ludra', 'Brahma', 'Kala', 'Uma'] as const;
export const SANGAWARA = ['Dangu', 'Jangur', 'Gigis', 'Nohan', 'Ogan', 'Erangan', 'Urungan', 'Tulus', 'Dadi'] as const;
export const DASAWARA = ['Pandita', 'Pati', 'Suka', 'Duka', 'Sri', 'Manuh', 'Manusa', 'Raja', 'Dewa', 'Raksasa'] as const;

export const NAMA_WEWARAN = [
  'Ekawara', 'Dwiwara', 'Triwara', 'Caturwara', 'Pancawara', 'Sadwara', 'Saptawara', 'Astawara', 'Sangawara', 'Dasawara',
] as const;

/**
 * Acuan: Galungan (Buda Kliwon Dungulan) 19 November 2025 = hari ke-73 pawukon (0 = Redite Sinta).
 * Dicocokkan dengan m.kalenderbali.org.
 */
const ACUAN = nomorHari({ tahun: 2025, bulan: 11, hari: 19 });
const ACUAN_INDEKS = 73;

/** Indeks hari dalam siklus pawukon 210 hari (0 = Redite Sinta). */
export function indeksPawukon(t: Tanggal | number): number {
  const n = typeof t === 'number' ? t : nomorHari(t);
  return (((ACUAN_INDEKS + n - ACUAN) % 210) + 210) % 210;
}

export interface Pawukon {
  /** 0–209 */
  indeks: number;
  /** 0–29 */
  wuku: number;
  saptawara: number;
  pancawara: number;
  triwara: number;
  sadwara: number;
  /** Indeks caturwara, astawara, sangawara (sudah memperhitungkan Jaya Tiga / Kala Tiga / Dangu Pat). */
  caturwara: number;
  astawara: number;
  sangawara: number;
  /** Urip saptawara + pancawara. */
  urip: number;
  /** true = Luwang (urip ganjil); ekawara kosong bila urip genap. */
  ekawaraLuang: boolean;
  /** 0 = Menga (urip genap), 1 = Pepet (urip ganjil). */
  dwiwara: number;
  dasawara: number;
  ingkel: number;
}

export function hitungPawukon(t: Tanggal | number): Pawukon {
  const i = indeksPawukon(t);
  const s = i % 7;
  const p = (i + 1) % 5;
  const w = Math.floor(i / 7);
  const urip = URIP_SAPTAWARA[s] + URIP_PANCAWARA[p];
  // Jaya Tiga & Kala Tiga: hari ke-71..73 (indeks 70..72) caturwara Jaya, astawara Kala.
  const caturwara = i <= 70 ? i % 4 : i <= 72 ? 2 : (i - 2) % 4;
  const astawara = i <= 70 ? i % 8 : i <= 72 ? 6 : (i - 2) % 8;
  // Dangu Pat: empat hari pertama pawukon = Dangu.
  const sangawara = i <= 3 ? 0 : (i - 3) % 9;
  return {
    indeks: i,
    wuku: w,
    saptawara: s,
    pancawara: p,
    triwara: i % 3,
    sadwara: i % 6,
    caturwara,
    astawara,
    sangawara,
    urip,
    ekawaraLuang: urip % 2 === 1,
    dwiwara: urip % 2,
    dasawara: urip % 10,
    ingkel: w % 6,
  };
}

/** Nama kesepuluh wewaran berurutan Ekawara..Dasawara. Ekawara kosong ditulis '—'. */
export function namaWewaran(p: Pawukon): string[] {
  return [
    p.ekawaraLuang ? 'Luwang' : '—',
    p.dwiwara ? 'Pepet' : 'Menga',
    TRIWARA[p.triwara],
    CATURWARA[p.caturwara],
    PANCAWARA[p.pancawara],
    SADWARA[p.sadwara],
    SAPTAWARA[p.saptawara],
    ASTAWARA[p.astawara],
    SANGAWARA[p.sangawara],
    DASAWARA[p.dasawara],
  ];
}
