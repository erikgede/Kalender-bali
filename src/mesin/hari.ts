import { LIBUR, type Libur } from './data/libur';
import { BHATARA, INGKEL, WUKU, hitungPawukon, namaWewaran, type Pawukon } from './pawukon';
import { daftarRahinan, type Rahinan } from './rahinan';
import { hitungSasih, type InfoSasih } from './sasih';
import { dariNomorHari, keKunci, nomorHari, type Tanggal } from './tanggal';

export interface HariBali {
  tanggal: Tanggal;
  pawukon: Pawukon;
  /** Nama Ekawara..Dasawara. */
  wewaran: string[];
  wuku: string;
  bhatara: string;
  ingkel: string;
  sasih: InfoSasih;
  rahinan: Rahinan[];
  libur: Libur[];
}

const liburPerTanggal = new Map<string, Libur[]>();
for (const l of LIBUR) liburPerTanggal.set(l.tanggal, [...(liburPerTanggal.get(l.tanggal) ?? []), l]);

const cache = new Map<string, HariBali>();

/** Semua informasi Bali untuk satu tanggal. Hasil di-cache (perhitungan murah, tapi layar bulan memanggil ~42x). */
export function hitungHari(t: Tanggal): HariBali {
  const k = keKunci(t);
  const ada = cache.get(k);
  if (ada) return ada;
  const p = hitungPawukon(t);
  const s = hitungSasih(t);
  const hasil: HariBali = {
    tanggal: t,
    pawukon: p,
    wewaran: namaWewaran(p),
    wuku: WUKU[p.wuku],
    bhatara: BHATARA[p.wuku],
    ingkel: INGKEL[p.ingkel],
    sasih: s,
    rahinan: daftarRahinan(
      p,
      s,
      hitungSasih(dariNomorHari(nomorHari(t) + 1)),
      hitungSasih(dariNomorHari(nomorHari(t) - 1)),
      hitungSasih(dariNomorHari(nomorHari(t) + 3)),
    ),
    libur: liburPerTanggal.get(k) ?? [],
  };
  if (cache.size > 2000) cache.clear();
  cache.set(k, hasil);
  return hasil;
}
