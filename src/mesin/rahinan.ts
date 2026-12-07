import { WUKU, type Pawukon } from './pawukon';
import type { InfoSasih } from './sasih';

export type JenisRahinan = 'hari-raya' | 'bulan' | 'tumpek' | 'kajeng-kliwon' | 'buda-cemeng' | 'anggara-kasih';

export interface Rahinan {
  nama: string;
  jenis: JenisRahinan;
  /** true bila tanggalnya dari rumus sasih di luar tabel terverifikasi. */
  perkiraan?: boolean;
}

/** Rahinan pada satu hari. Urutan: Nyepi, Purnama/Tilem, hari raya pawukon, lalu rahinan rutin. */
export function daftarRahinan(p: Pawukon, s: InfoSasih): Rahinan[] {
  const r: Rahinan[] = [];
  const w = p.wuku;
  const sap = p.saptawara;
  const pan = p.pancawara;
  const perk = s.perkiraan || undefined;

  if (s.nyepi) r.push({ nama: 'Nyepi', jenis: 'hari-raya', perkiraan: perk });
  if (s.tilem) r.push({ nama: `Tilem ${s.sasih}`, jenis: 'bulan', perkiraan: perk });
  if (s.purnama) r.push({ nama: `Purnama ${s.sasih}`, jenis: 'bulan', perkiraan: perk });

  if (w === 10 && sap === 3) r.push({ nama: 'Galungan', jenis: 'hari-raya' });
  if (w === 11 && sap === 6) r.push({ nama: 'Kuningan', jenis: 'hari-raya' });
  if (w === 29 && sap === 6) r.push({ nama: 'Saraswati', jenis: 'hari-raya' });
  if (w === 0 && sap === 3) r.push({ nama: 'Pagerwesi', jenis: 'hari-raya' });
  if (sap === 6 && pan === 4 && w !== 11) r.push({ nama: `Tumpek ${WUKU[w]}`, jenis: 'tumpek' });
  if (sap === 3 && pan === 3) r.push({ nama: `Buda Cemeng ${WUKU[w]}`, jenis: 'buda-cemeng' });
  if (sap === 2 && pan === 4) r.push({ nama: `Anggara Kasih ${WUKU[w]}`, jenis: 'anggara-kasih' });
  if (p.triwara === 2 && pan === 4) r.push({ nama: 'Kajeng Kliwon', jenis: 'kajeng-kliwon' });
  return r;
}
