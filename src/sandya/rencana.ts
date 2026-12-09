/**
 * Puja Tri Sandya: pengaturan alarm dan rencana notifikasi (murni, tanpa modul native, supaya bisa dites).
 */
export type SesiSandya = 'pagi' | 'siang' | 'sore';
export const SEMUA_SESI: SesiSandya[] = ['pagi', 'siang', 'sore'];
export const NAMA_SESI: Record<SesiSandya, string> = { pagi: 'Pagi', siang: 'Siang', sore: 'Sore' };

export interface JadwalSesi {
  nyala: boolean;
  /** 'HH:MM' 24 jam. */
  jam: string;
}

export interface PengaturanSandya {
  pagi: JadwalSesi;
  siang: JadwalSesi;
  sore: JadwalSesi;
  panjang: 'Gayatri saja' | 'Lengkap';
  /** Suara notifikasi (file berbeda; volume notifikasi tetap mengikuti volume sistem HP). */
  suara: 'Pelan' | 'Normal';
  /** Hanya getar dan notifikasi, tanpa suara. */
  senyap: boolean;
  /** Volume pemutar dalam aplikasi, 0..1. */
  volume: number;
}

export const SANDYA_BAWAAN: PengaturanSandya = {
  pagi: { nyala: false, jam: '06:00' },
  siang: { nyala: false, jam: '12:00' },
  sore: { nyala: false, jam: '18:00' },
  panjang: 'Gayatri saja',
  suara: 'Normal',
  senyap: false,
  volume: 0.8,
};

/** Bait Gayatri di assets/audio/tri-sandya.m4a (detik, dari pemilik): mulai 0:15, selesai 1:06. */
export const GAYATRI_MULAI = 15;
export const GAYATRI_AKHIR = 66;

/** Batas suara notifikasi iOS (lebih panjang dari ini, iOS memakai suara bawaan). */
export const BATAS_SUARA_IOS = 30;

export function uraiJam(jam: string): { jam: number; menit: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(jam);
  if (!m) return { jam: 0, menit: 0 };
  return { jam: Math.min(23, Number(m[1])), menit: Math.min(59, Number(m[2])) };
}

export function formatJam(j: number, m: number): string {
  return `${String(j).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Geser jam sebanyak `menit` (boleh negatif), berputar dalam 24 jam. */
export function geserJam(jam: string, menit: number): string {
  const { jam: j, menit: m } = uraiJam(jam);
  const total = (((j * 60 + m + menit) % 1440) + 1440) % 1440;
  return formatJam(Math.floor(total / 60), total % 60);
}

/** Kanal Android: suara kanal tidak bisa diubah setelah dibuat, jadi tiap pilihan suara punya kanal sendiri. */
export type KanalSandya = 'sandya-normal' | 'sandya-pelan' | 'sandya-senyap';

/**
 * Suara notifikasi (dibuat dari MP3 pemilik):
 * - iOS: WAV 29,5 dtk (awal Gayatri, memudar), karena iOS menolak suara notifikasi > 30 dtk.
 * - Android: OGG berisi Gayatri penuh (51 dtk).
 * Pelan = -10 dB dari Normal.
 */
export const FILE_SUARA: Record<'ios' | 'android', Record<'Pelan' | 'Normal', string>> = {
  ios: { Normal: 'tri_sandya_normal.wav', Pelan: 'tri_sandya_pelan.wav' },
  android: { Normal: 'tri_sandya_normal_android.ogg', Pelan: 'tri_sandya_pelan_android.ogg' },
};

export interface RencanaNotifikasi {
  sesi: SesiSandya;
  jam: number;
  menit: number;
  kanal: KanalSandya;
  /** Nama file suara notifikasi, atau null untuk senyap (getar saja). */
  suara: string | null;
  /** Ketuk notifikasi membuka pemutar yang langsung memutar sampai habis. */
  putar: boolean;
}

export function rencanaNotifikasi(s: PengaturanSandya, os: 'ios' | 'android' = 'ios'): RencanaNotifikasi[] {
  return SEMUA_SESI.filter((k) => s[k].nyala).map((sesi) => {
    const { jam, menit } = uraiJam(s[sesi].jam);
    return {
      sesi,
      jam,
      menit,
      kanal: s.senyap ? 'sandya-senyap' : s.suara === 'Pelan' ? 'sandya-pelan' : 'sandya-normal',
      suara: s.senyap ? null : FILE_SUARA[os][s.suara],
      putar: s.panjang === 'Lengkap',
    };
  });
}

/** Gabungkan pengaturan tersimpan (mungkin dari versi lama / tidak lengkap) dengan bawaan. */
export function rapikanSandya(v: unknown): PengaturanSandya {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<PengaturanSandya>;
  const sesi = (k: SesiSandya): JadwalSesi => {
    const x = o[k];
    if (!x || typeof x !== 'object') return SANDYA_BAWAAN[k];
    const sah = typeof x.jam === 'string' && /^\d{1,2}:\d{2}$/.test(x.jam);
    const { jam, menit } = uraiJam(sah ? (x.jam as string) : SANDYA_BAWAAN[k].jam);
    return { nyala: !!x.nyala, jam: formatJam(jam, menit) };
  };
  const vol = typeof o.volume === 'number' && isFinite(o.volume) ? Math.max(0, Math.min(1, o.volume)) : SANDYA_BAWAAN.volume;
  return {
    pagi: sesi('pagi'),
    siang: sesi('siang'),
    sore: sesi('sore'),
    panjang: o.panjang === 'Lengkap' ? 'Lengkap' : 'Gayatri saja',
    suara: o.suara === 'Pelan' ? 'Pelan' : 'Normal',
    senyap: !!o.senyap,
    volume: vol,
  };
}
