/**
 * Tabel Purnama & Tilem yang sudah dicocokkan dengan kalenderbali.com dan m.kalenderbali.org.
 * Tabel ini MENIMPA hasil rumus. Tahun di luar tabel diberi label "perkiraan".
 * 2027 memuat nampih Desta (dua kali Desta). Menunggu cek pakar wariga.
 */
export const TAHUN_TERVERIFIKASI = [2026, 2027] as const;

export const PURNAMA: Record<string, string> = {
  '2026-01-03': 'Kapitu', '2026-02-02': 'Kawolu', '2026-03-03': 'Kasanga', '2026-04-02': 'Kadasa',
  '2026-05-01': 'Desta', '2026-05-31': 'Sada', '2026-06-29': 'Kasa', '2026-07-29': 'Karo',
  '2026-08-27': 'Katiga', '2026-09-26': 'Kapat', '2026-10-25': 'Kalima', '2026-11-24': 'Kanem',
  '2026-12-23': 'Kapitu',
  '2027-01-22': 'Kawolu', '2027-02-20': 'Kasanga', '2027-03-22': 'Kadasa', '2027-04-20': 'Desta',
  '2027-05-20': 'Desta', '2027-06-19': 'Sada', '2027-07-18': 'Kasa', '2027-08-17': 'Karo',
  '2027-09-15': 'Katiga', '2027-10-15': 'Kapat', '2027-11-13': 'Kalima', '2027-12-13': 'Kanem',
};

export const TILEM: Record<string, string> = {
  '2026-01-18': 'Kapitu', '2026-02-16': 'Kawolu', '2026-03-18': 'Kasanga', '2026-04-16': 'Kadasa',
  '2026-05-16': 'Desta', '2026-06-14': 'Sada', '2026-07-14': 'Kasa', '2026-08-12': 'Karo',
  '2026-09-11': 'Katiga', '2026-10-11': 'Kapat', '2026-11-09': 'Kalima', '2026-12-09': 'Kanem',
  '2027-01-07': 'Kapitu', '2027-02-06': 'Kawolu', '2027-03-07': 'Kasanga', '2027-04-06': 'Kadasa',
  '2027-05-05': 'Desta', '2027-06-04': 'Desta', '2027-07-03': 'Sada', '2027-08-02': 'Kasa',
  '2027-08-31': 'Karo', '2027-09-30': 'Katiga', '2027-10-29': 'Kapat', '2027-11-28': 'Kalima',
  '2027-12-28': 'Kanem',
};

/** Hari Suci Nyepi (Tahun Baru Saka) = sehari setelah Tilem Kasanga. */
export const NYEPI: Record<string, number> = {
  '2026-03-19': 1948,
  '2027-03-08': 1949,
};
