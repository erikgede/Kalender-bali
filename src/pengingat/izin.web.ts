import type { Merek } from './tepat-waktu';

/** Versi web: tidak ada notifikasi terjadwal, layar hanya menampilkan penjelasan. */
export type StatusIzin = 'ya' | 'belum' | 'tolak';
export type StatusAlarmTepat = 'ya' | 'belum' | 'tidak-perlu';
export const tepatWaktuTersedia = false;
export const merekHp = (): Merek | null => null;
export const statusNotifikasi = async (): Promise<StatusIzin> => 'belum';
export const izinkanNotifikasi = async () => {};
export const statusAlarmTepat = async (): Promise<StatusAlarmTepat> => 'tidak-perlu';
export const cekIzinBerubah = async () => {};
export const pantauIzin = (_f: () => void) => () => {};
export const izinkanAlarmTepat = async () => {};
export const bukaInfoAplikasi = async () => {};
export const bukaPengaturanBaterai = async () => {};
export const kirimUji = async (_detik: number) => false;
