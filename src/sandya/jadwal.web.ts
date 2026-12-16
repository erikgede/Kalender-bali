import type { PengaturanSandya } from './rencana';

/**
 * Web: notifikasi terjadwal tidak andal di browser (halaman harus tetap terbuka),
 * jadi pengaturan hanya disimpan; penjadwalan nyata ada di aplikasi Android/iOS.
 */
export const JENIS = 'tri-sandya';
export async function mintaIzin(): Promise<boolean> {
  return false;
}
export async function aturJadwalSandya(_s: PengaturanSandya): Promise<void> {}
export function pantauKetukan(_buka: (putar: boolean) => void): () => void {
  return () => {};
}
export function pantauBerbunyiDiDepan(_f: () => void): () => void {
  return () => {};
}
export const jadwalTersedia = false;
