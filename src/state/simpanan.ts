/**
 * Data pengguna di AsyncStorage: kunci dan cara membacanya kembali. Murni (tanpa React Native) supaya bisa dites.
 *
 * PENTING untuk update: kunci di bawah sudah dipakai sejak 0.1.x. Jangan ganti nama kunci; bila bentuk data
 * berubah, tambahkan pemindahan di sini (lihat pindahkanPengaturanLama) supaya data lama tetap terbaca.
 * Update dari Play Store / App Store / OTA tidak menghapus AsyncStorage; yang menghapus hanya copot pasang
 * atau "Hapus data" di pengaturan HP.
 */
import type { ItemMilik } from './milik';
import { pindahkanPengaturanLama, type Pengaturan } from './pengaturan-dasar';
import { rapikanSandya } from '../sandya/rencana';

export const KUNCI_SIMPAN = {
  pengaturan: 'kb-pengaturan',
  milik: 'kb-milik',
  ring: 'kb-ring',
  premium: 'kb-premium',
  slot: 'kb-slot',
} as const;

function urai(teks: string | null | undefined): unknown {
  if (!teks) return undefined;
  try {
    return JSON.parse(teks);
  } catch {
    return undefined;
  }
}

/**
 * Pengaturan tersimpan + perubahan yang dibuat pengguna sebelum data selesai dimuat (jangan sampai hilang).
 * Nilai tak dikenal dari versi lama dibiarkan (tidak dipakai), nilai baru diisi bawaan.
 */
export function gabungPengaturan(awal: Pengaturan, teks: string | null | undefined, ubahanAwal: Partial<Pengaturan> = {}): Pengaturan {
  const o = urai(teks);
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ...awal, ...ubahanAwal };
  const simpan = o as Record<string, unknown>;
  return {
    ...awal,
    ...(simpan as Partial<Pengaturan>),
    ...pindahkanPengaturanLama(simpan),
    triSandya: rapikanSandya(simpan.triSandya),
    ...ubahanAwal,
  };
}

/** Daftar otonan/odalan tersimpan. null = tidak terbaca (biarkan apa adanya, jangan ditimpa kosong). */
export function bacaMilik(teks: string | null | undefined): ItemMilik[] | null {
  if (!teks) return [];
  const o = urai(teks);
  if (!Array.isArray(o)) return null;
  return o.filter((x): x is ItemMilik => !!x && typeof x === 'object' && typeof (x as ItemMilik).id === 'string');
}

/** Item tersimpan + item yang ditambah sebelum data selesai dimuat (tanpa duplikat). */
export function gabungMilikAwal(tersimpan: ItemMilik[], baru: ItemMilik[]): ItemMilik[] {
  const ada = new Set(tersimpan.map((x) => x.id));
  return [...tersimpan, ...baru.filter((x) => !ada.has(x.id))];
}

/** Daftar menurut urutan id baru. Item yang tidak disebut (mis. baru ditambah) tetap ada di akhir; id asing diabaikan. */
export function urutkanMilik(daftar: ItemMilik[], id: string[]): ItemMilik[] {
  const urut = [...new Set(id)].map((x) => daftar.find((d) => d.id === x)).filter((x): x is ItemMilik => !!x);
  return [...urut, ...daftar.filter((d) => !urut.includes(d))];
}
