import type { RencanaPengingat } from './rencana';

/** Web: notifikasi terjadwal tidak andal di browser, jadi pengingat hanya ada di aplikasi Android/iOS. */
export const JENIS = 'pengingat';
export async function statusIzin(): Promise<'ya' | 'belum' | 'tolak'> {
  return 'belum';
}
export async function aturJadwalPengingat(_r: RencanaPengingat[]): Promise<void> {}
export function pantauKetukanPengingat(_buka: (tanggal: string) => void): () => void {
  return () => {};
}
export const pengingatTersedia = false;
