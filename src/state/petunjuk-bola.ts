/**
 * Aturan tampil petunjuk gerakan "bola peraga" (pemilik 19 Des). Murni (tanpa React Native) supaya bisa dites.
 *
 * - Alur penuh (7 langkah tanpa teks) tampil sekali saat pertama buka.
 * - Bila dilewati sebelum selesai, alur penuh muncul sekali lagi pada pembukaan app berikutnya; setelah itu tidak lagi.
 * - Setelah alur penuh (selesai atau 2 kali dilewati) dan lewat JEDA_MINI, gerakan yang belum pernah dicoba
 *   (ketuk ring, buka kartu, mode bulan) mendapat bola kecil untuk gerakan itu saja, masing-masing sekali,
 *   paling banyak satu per pembukaan app.
 * - Pengaturan > Tampilkan ulang petunjuk (petunjukUlang) memutar ulang alur penuh.
 */

export type LangkahBola = 'muncul' | 'ketuk' | 'xPopout' | 'naik' | 'ciutkan' | 'kalender' | 'kembali';
export type GerakCoba = 'ring' | 'kartu' | 'bulan';

export const ALUR_PENUH: LangkahBola[] = ['muncul', 'ketuk', 'xPopout', 'naik', 'ciutkan', 'kalender', 'kembali'];
export const ALUR_MINI: Record<GerakCoba, LangkahBola[]> = {
  ring: ['ketuk', 'xPopout'],
  kartu: ['naik', 'ciutkan'],
  bulan: ['kalender', 'kembali'],
};
export const JEDA_MINI = 3 * 864e5;
export const KUNCI_BOLA = 'kb-hint-bola';
export const KUNCI_COBA = 'kb-hint-bola-coba';

export interface CatatanBola {
  /** Waktu alur penuh selesai ditonton (0 = belum). */
  selesai: number;
  /** Berapa kali alur penuh dilewati. */
  lewati: number;
  /** Waktu alur penuh terakhir ditampilkan. */
  waktu: number;
  /** Bola kecil yang sudah pernah ditampilkan. */
  mini: Partial<Record<GerakCoba, number>>;
  /** Nilai petunjukUlang saat catatan ini dibuat (lebih kecil = pengguna menekan Tampilkan ulang). */
  ulang: number;
}

export type CatatanCoba = Partial<Record<GerakCoba, number>>;

const KOSONG: CatatanBola = { selesai: 0, lewati: 0, waktu: 0, mini: {}, ulang: 0 };

export function bacaCatatan(teks: string | null | undefined): CatatanBola {
  try {
    const o = teks ? JSON.parse(teks) : null;
    if (o && typeof o === 'object') {
      return {
        selesai: +o.selesai || 0,
        lewati: +o.lewati || 0,
        waktu: +o.waktu || 0,
        mini: o.mini && typeof o.mini === 'object' ? o.mini : {},
        ulang: +o.ulang || 0,
      };
    }
  } catch {}
  return { ...KOSONG, mini: {} };
}

export function bacaCoba(teks: string | null | undefined): CatatanCoba {
  try {
    const o = teks ? JSON.parse(teks) : null;
    if (o && typeof o === 'object') return o as CatatanCoba;
  } catch {}
  return {};
}

/** Tentukan petunjuk yang tampil pada pembukaan ini. `mini` = gerakan yang diperagakan sendirian. */
export function putuskanBola(
  rec: CatatanBola,
  coba: CatatanCoba,
  petunjukUlang: number,
  kini: number,
): { urutan: LangkahBola[]; mini?: GerakCoba } | null {
  if (petunjukUlang > rec.ulang) return { urutan: ALUR_PENUH };
  const tuntas = rec.selesai > 0 || rec.lewati >= 2;
  if (!tuntas) return { urutan: ALUR_PENUH };
  if (kini - Math.max(rec.selesai, rec.waktu) < JEDA_MINI) return null;
  for (const g of ['ring', 'kartu', 'bulan'] as GerakCoba[]) {
    if (!coba[g] && !rec.mini[g]) return { urutan: ALUR_MINI[g], mini: g };
  }
  return null;
}

/** Catatan baru setelah petunjuk ditampilkan: `hasil` = selesai ditonton atau dilewati. */
export function catatHasil(
  rec: CatatanBola,
  keputusan: { urutan: LangkahBola[]; mini?: GerakCoba },
  hasil: 'selesai' | 'lewati',
  petunjukUlang: number,
  kini: number,
): CatatanBola {
  if (keputusan.mini) return { ...rec, mini: { ...rec.mini, [keputusan.mini]: kini } };
  // Tampilkan ulang dari Pengaturan: mulai hitungan baru.
  const dasar = petunjukUlang > rec.ulang ? { ...KOSONG, mini: rec.mini, ulang: petunjukUlang } : rec;
  return hasil === 'selesai'
    ? { ...dasar, selesai: kini, waktu: kini }
    : { ...dasar, lewati: dasar.lewati + 1, waktu: kini };
}
