import { WUKU, type Pawukon } from './pawukon';
import type { InfoSasih } from './sasih';

export type JenisRahinan = 'hari-raya' | 'rangkaian' | 'pujawali' | 'bulan' | 'upacara' | 'tumpek' | 'kajeng-kliwon' | 'buda-kliwon' | 'buda-cemeng' | 'anggara-kasih';

export interface Rahinan {
  nama: string;
  jenis: JenisRahinan;
  /** true bila tanggalnya dari rumus sasih di luar tabel terverifikasi. */
  perkiraan?: boolean;
}

/**
 * Rahinan pada satu hari. Urutan: Nyepi, Siwaratri, Purnama/Tilem, hari raya pawukon (dengan rangkaiannya),
 * lalu rahinan rutin. `besok` = info sasih hari berikutnya (untuk Siwaratri, Pengerupukan), `kemarin` = hari sebelumnya (Ngembak Geni),
 * `tigaHariLagi` = tiga hari sesudahnya (Melasti).
 */
export function daftarRahinan(
  p: Pawukon,
  s: InfoSasih,
  besok?: InfoSasih,
  kemarin?: InfoSasih,
  tigaHariLagi?: InfoSasih,
): Rahinan[] {
  const r: Rahinan[] = [];
  const w = p.wuku;
  const sap = p.saptawara;
  const pan = p.pancawara;
  const perk = s.perkiraan || undefined;

  // Rangkaian Nyepi: Melasti (tiga hari sebelum Nyepi menurut kalender cetak; hari pastinya mengikuti desa adat),
  // Pengerupukan (Tawur Kasanga, sehari sebelum = Tilem Kasanga), Nyepi, Ngembak Geni (sehari sesudah).
  if (tigaHariLagi?.nyepi) r.push({ nama: 'Melasti', jenis: 'rangkaian', perkiraan: tigaHariLagi.perkiraan || undefined });
  if (besok?.nyepi) r.push({ nama: 'Pengerupukan', jenis: 'rangkaian', perkiraan: besok.perkiraan || undefined });
  if (s.nyepi) r.push({ nama: 'Nyepi', jenis: 'hari-raya', perkiraan: perk });
  if (kemarin?.nyepi) r.push({ nama: 'Ngembak Geni', jenis: 'rangkaian', perkiraan: kemarin.perkiraan || undefined });
  if (besok?.tilem && besok.sasih === 'Kapitu' && !s.tilem)
    r.push({ nama: 'Siwaratri', jenis: 'hari-raya', perkiraan: besok.perkiraan || undefined });
  if (s.tilem) r.push({ nama: `Tilem ${s.sasih}`, jenis: 'bulan', perkiraan: perk });
  if (s.tilem && s.sasih === 'Kanem') r.push({ nama: 'Nangluk Merana', jenis: 'upacara', perkiraan: perk });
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
  // Ulihan & Pemacekan Agung (Redite & Soma Kuningan), Penampahan Kuningan, Kuningan, Umanis Kuningan, lalu Pegatwakan (Buda Kliwon Pahang, 35 hari sesudah Galungan).
  if (w === 9 && sap === 4) r.push({ nama: 'Sugihan Jawa', jenis: 'rangkaian' });
  if (w === 9 && sap === 5) r.push({ nama: 'Sugihan Bali', jenis: 'rangkaian' });
  if (w === 10 && sap === 0) r.push({ nama: 'Penyekeban', jenis: 'rangkaian' });
  if (w === 10 && sap === 1) r.push({ nama: 'Penyajaan', jenis: 'rangkaian' });
  if (w === 10 && sap === 2) r.push({ nama: 'Penampahan Galungan', jenis: 'rangkaian' });
  if (w === 10 && sap === 3) r.push({ nama: 'Galungan', jenis: 'hari-raya' });
  if (w === 10 && sap === 4) r.push({ nama: 'Umanis Galungan', jenis: 'rangkaian' });
  if (w === 10 && sap === 6) r.push({ nama: 'Pemaridan Guru', jenis: 'rangkaian' });
  if (w === 11 && sap === 0) r.push({ nama: 'Ulihan', jenis: 'rangkaian' });
  if (w === 11 && sap === 1) r.push({ nama: 'Pemacekan Agung', jenis: 'rangkaian' });
  if (w === 11 && sap === 5) r.push({ nama: 'Penampahan Kuningan', jenis: 'rangkaian' });
  if (w === 11 && sap === 6) r.push({ nama: 'Kuningan', jenis: 'hari-raya' });
  if (w === 12 && sap === 0) r.push({ nama: 'Umanis Kuningan', jenis: 'rangkaian' });
  if (w === 15 && sap === 3 && pan === 4) r.push({ nama: 'Pegatwakan', jenis: 'rangkaian' });

  // Pujawali (rerainan pawukon): Bhatara Guru (Redite Umanis Ukir), Bhatara-Bhatari di merajan (Soma Umanis Tolu),
  // Bhatara Brahma (Soma Paing Warigadean dan Anggara Paing Medangkungan; keputusan pemilik: pakai keduanya),
  // Bhatari Sri (setiap Sukra Umanis; yang di Warigadean disebut Pujawali).
  if (w === 2 && sap === 0 && pan === 0) r.push({ nama: 'Pujawali Bhatara Guru', jenis: 'pujawali' });
  if (w === 4 && sap === 1 && pan === 0) r.push({ nama: 'Soma Umanis Tolu', jenis: 'pujawali' });
  if (w === 7 && sap === 1 && pan === 1) r.push({ nama: 'Pujawali Bhatara Brahma', jenis: 'pujawali' });
  if (w === 19 && sap === 2 && pan === 1) r.push({ nama: 'Pemujaan Bhatara Brahma', jenis: 'pujawali' });
  if (sap === 5 && pan === 0) r.push({ nama: w === 7 ? 'Pujawali Bhatari Sri' : 'Hari Bhatari Sri', jenis: 'pujawali' });
  if (sap === 6 && pan === 4 && w !== 11) r.push({ nama: `Tumpek ${WUKU[w]}`, jenis: 'tumpek' });
  // Buda Kliwon lain sudah punya nama sendiri: Pagerwesi (Sinta), Galungan (Dungulan), Pegatwakan (Pahang).
  if (sap === 3 && pan === 4 && w !== 0 && w !== 10 && w !== 15) r.push({ nama: `Buda Kliwon ${WUKU[w]}`, jenis: 'buda-kliwon' });
  if (sap === 3 && pan === 3) r.push({ nama: `Buda Cemeng ${WUKU[w]}`, jenis: 'buda-cemeng' });
  if (sap === 2 && pan === 4) r.push({ nama: `Anggara Kasih ${WUKU[w]}`, jenis: 'anggara-kasih' });
  if (p.triwara === 2 && pan === 4) r.push({ nama: `Kajeng Kliwon ${sebutanKajengKliwon(p, s)}`, jenis: 'kajeng-kliwon' });
  return r;
}

/** Pamelastali = Redite Watugunung (Watugunung Runtuh); selain itu Enyitan saat penanggal (sampai Purnama), Uwudan saat pangelong (sampai Tilem). */
function sebutanKajengKliwon(p: Pawukon, s: InfoSasih): string {
  if (p.wuku === 29) return 'Pamelastali';
  return s.penanggal && !s.tilem ? 'Enyitan' : 'Uwudan';
}

/** Tingkat hari raya besar untuk ring merah di sekitar angka tanggal: utama (Galungan, Kuningan, Nyepi,
 *  Saraswati, Pagerwesi, Siwaratri) = ring tebal; rangkaiannya = ring tipis. */
export type TingkatHariRaya = 'utama' | 'rangkaian';
export function tingkatHariRaya(daftar: Rahinan[]): TingkatHariRaya | undefined {
  if (daftar.some((x) => x.jenis === 'hari-raya')) return 'utama';
  if (daftar.some((x) => x.jenis === 'rangkaian')) return 'rangkaian';
  return undefined;
}
