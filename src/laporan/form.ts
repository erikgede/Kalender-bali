/**
 * Laporan masa uji lewat Google Form (milik akun Bli Bali).
 *
 * Cara memasang: buat form sesuai panduan/google-form-laporan.md, buka
 * ⋮ > "Dapatkan link isian otomatis", isi tiap kotak lalu salin linknya
 * dan tempel di LINK_ISIAN di bawah. Urutan "entry.*" di link mengikuti
 * urutan pertanyaan di form, jadi urutan PERTANYAAN di bawah harus sama.
 *
 * Form terpasang 9 Des 2026. Bila LINK_ISIAN dikosongkan, aplikasi kembali memakai lembar Bagikan.
 */
export const LINK_ISIAN =
  'https://docs.google.com/forms/d/e/1FAIpQLScmQaa_L05MpCgtQVHPq-9HhHRzWxfk8v2YWoZ8cFDRMSQmHw/viewform?usp=pp_url&entry.121248835=Tanggal+atau+wewaran+keliru&entry.1948535888=2&entry.1324632237=3&entry.45801050=4&entry.349533898=5&entry.1561391227=6&entry.1825956560=7';

/** Urutan pertanyaan di Google Form (harus sama dengan form). */
export const PERTANYAAN = ['jenis', 'cerita', 'tanggal', 'bagian', 'diAplikasi', 'perangkat', 'kontak'] as const;
export type Pertanyaan = (typeof PERTANYAAN)[number];

/** Pilihan jawaban "Jenis laporan" — teksnya harus persis sama dengan di form. */
export const JENIS = {
  tanggal: 'Tanggal atau wewaran keliru',
  masalah: 'Aplikasi bermasalah',
  usulan: 'Usulan fitur',
} as const;

export type IsianLaporan = Partial<Record<Pertanyaan, string>>;

export type FormLaporan = { dasar: string; entri: Record<Pertanyaan, string> };

/** Baca link isian otomatis Google Form: alamat form + nomor entry per pertanyaan. */
export function bacaLinkIsian(link: string): FormLaporan | null {
  const bersih = link.trim();
  if (!bersih) return null;
  const [dasar, kueri = ''] = bersih.split('?');
  if (!/^https:\/\/docs\.google\.com\/forms\/.+\/viewform$/.test(dasar)) return null;
  const nomor: string[] = [];
  for (const m of kueri.matchAll(/(?:^|&)(entry\.\d+)=/g)) if (!nomor.includes(m[1])) nomor.push(m[1]);
  if (nomor.length < PERTANYAAN.length) return null;
  const entri = Object.fromEntries(PERTANYAAN.map((p, i) => [p, nomor[i]])) as Record<Pertanyaan, string>;
  return { dasar, entri };
}

/** Link form yang sudah terisi otomatis (pelapor tinggal menekan Kirim di Google Form). */
export function linkLaporan(form: FormLaporan, isi: IsianLaporan): string {
  const bagian = ['usp=pp_url'];
  for (const p of PERTANYAAN) {
    const v = isi[p]?.trim();
    if (v) bagian.push(`${form.entri[p]}=${encodeURIComponent(v)}`);
  }
  return `${form.dasar}?${bagian.join('&')}`;
}

/** Ringkasan perangkat dari user agent browser (web). */
export function perangkatDariUA(ua: string): string {
  const android = ua.match(/Android ([\d.]+)/);
  if (android) {
    const model = ua.match(/Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+?)(?: Build|\))/i)?.[1]?.trim();
    return `Android ${android[1]}${model && model !== 'K' ? ` (${model})` : ''}`;
  }
  const ios = ua.match(/(iPhone|iPad)[^)]*OS ([\d_]+)/);
  if (ios) return `${ios[1]} iOS ${ios[2].replace(/_/g, '.')}`;
  if (/Windows/.test(ua)) return 'Windows';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Tidak diketahui';
}

export const FORM_LAPORAN = bacaLinkIsian(LINK_ISIAN);
