import { WUKU, type Pawukon } from './pawukon';
import type { InfoSasih } from './sasih';

export type JenisRahinan = 'hari-raya' | 'rangkaian' | 'pujawali' | 'bulan' | 'tumpek' | 'kajeng-kliwon' | 'buda-cemeng' | 'anggara-kasih';

export interface Rahinan {
  nama: string;
  jenis: JenisRahinan;
  /** true bila tanggalnya dari rumus sasih di luar tabel terverifikasi. */
  perkiraan?: boolean;
}

/**
 * Rahinan pada satu hari. Urutan: Nyepi, Siwaratri, Purnama/Tilem, hari raya pawukon (dengan rangkaiannya),
 * lalu rahinan rutin. `besok` = info sasih hari berikutnya (untuk Siwaratri, Purwaning Tilem Kapitu).
 */
export function daftarRahinan(p: Pawukon, s: InfoSasih, besok?: InfoSasih): Rahinan[] {
  const r: Rahinan[] = [];
  const w = p.wuku;
  const sap = p.saptawara;
  const pan = p.pancawara;
  const perk = s.perkiraan || undefined;

  if (s.nyepi) r.push({ nama: 'Nyepi', jenis: 'hari-raya', perkiraan: perk });
  if (besok?.tilem && besok.sasih === 'Kapitu' && !s.tilem)
    r.push({ nama: 'Siwaratri', jenis: 'hari-raya', perkiraan: besok.perkiraan || undefined });
  if (s.tilem) r.push({ nama: `Tilem ${s.sasih}`, jenis: 'bulan', perkiraan: perk });
  if (s.purnama) r.push({ nama: `Purnama ${s.sasih}`, jenis: 'bulan', perkiraan: perk });

  // Rangkaian Saraswati (wuku Watugunung lalu Sinta): Paid-paidan, Urip, Pategtegan, Pangredanaan, Saraswati,
  // Banyu Pinaruh, Soma Ribek, Sabuh Mas, Pagerwesi.
  if (w === 29 && sap === 2) r.push({ nama: 'Paid-paidan', jenis: 'rangkaian' });
  if (w === 29 && sap === 3) r.push({ nama: 'Urip', jenis: 'rangkaian' });
  if (w === 29 && sap === 4) r.push({ nama: 'Pategtegan', jenis: 'rangkaian' });
  if (w === 29 && sap === 5) r.push({ nama: 'Pangredanaan', jenis: 'rangkaian' });
  if (w === 29 && sap === 6) r.push({ nama: 'Saraswati', jenis: 'hari-raya' });
  if (w === 0 && sap === 0) r.push({ nama: 'Banyu Pinaruh', jenis: 'rangkaian' });
  if (w === 0 && sap === 1) r.push({ nama: 'Soma Ribek', jenis: 'rangkaian' });
  if (w === 0 && sap === 2) r.push({ nama: 'Sabuh Mas', jenis: 'rangkaian' });
  if (w === 0 && sap === 3) r.push({ nama: 'Pagerwesi', jenis: 'hari-raya' });

  // Rangkaian Galungan-Kuningan: Sugihan Jawa & Bali (Sungsang), Penyekeban s/d Pemaridan Guru (Dungulan),
  // Penampahan Kuningan, Kuningan, Umanis Kuningan, lalu Pegatwakan (Buda Kliwon Pahang, 35 hari sesudah Galungan).
  if (w === 9 && sap === 4) r.push({ nama: 'Sugihan Jawa', jenis: 'rangkaian' });
  if (w === 9 && sap === 5) r.push({ nama: 'Sugihan Bali', jenis: 'rangkaian' });
  if (w === 10 && sap === 0) r.push({ nama: 'Penyekeban', jenis: 'rangkaian' });
  if (w === 10 && sap === 1) r.push({ nama: 'Penyajaan', jenis: 'rangkaian' });
  if (w === 10 && sap === 2) r.push({ nama: 'Penampahan Galungan', jenis: 'rangkaian' });
  if (w === 10 && sap === 3) r.push({ nama: 'Galungan', jenis: 'hari-raya' });
  if (w === 10 && sap === 4) r.push({ nama: 'Umanis Galungan', jenis: 'rangkaian' });
  if (w === 10 && sap === 6) r.push({ nama: 'Pemaridan Guru', jenis: 'rangkaian' });
  if (w === 11 && sap === 5) r.push({ nama: 'Penampahan Kuningan', jenis: 'rangkaian' });
  if (w === 11 && sap === 6) r.push({ nama: 'Kuningan', jenis: 'hari-raya' });
  if (w === 12 && sap === 0) r.push({ nama: 'Umanis Kuningan', jenis: 'rangkaian' });
  if (w === 15 && sap === 3 && pan === 4) r.push({ nama: 'Pegatwakan', jenis: 'rangkaian' });

  // Pujawali (rerainan pawukon): Bhatara Guru (Redite Umanis Ukir), Bhatara Brahma (Soma Paing Warigadean),
  // Bhatari Sri (Sukra Umanis Warigadean).
  if (w === 2 && sap === 0 && pan === 0) r.push({ nama: 'Pujawali Bhatara Guru', jenis: 'pujawali' });
  if (w === 7 && sap === 1 && pan === 1) r.push({ nama: 'Pujawali Bhatara Brahma', jenis: 'pujawali' });
  if (w === 7 && sap === 5 && pan === 0) r.push({ nama: 'Pujawali Bhatari Sri', jenis: 'pujawali' });
  if (sap === 6 && pan === 4 && w !== 11) r.push({ nama: `Tumpek ${WUKU[w]}`, jenis: 'tumpek' });
  if (sap === 3 && pan === 3) r.push({ nama: `Buda Cemeng ${WUKU[w]}`, jenis: 'buda-cemeng' });
  if (sap === 2 && pan === 4) r.push({ nama: `Anggara Kasih ${WUKU[w]}`, jenis: 'anggara-kasih' });
  if (p.triwara === 2 && pan === 4) r.push({ nama: 'Kajeng Kliwon', jenis: 'kajeng-kliwon' });
  return r;
}
