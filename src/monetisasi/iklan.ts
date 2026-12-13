/**
 * SEMENTARA tanpa AdMob (13 Des): APK 0.1.7-0.1.8 berhenti di layar logo setelah modul iklan  pembayaran dipasang.
 * Kode asli (AdMob + UMP) ada di commit 288decd, file src/monetisasi/iklan.ts. Lihat store/monetisasi.md.
 */
/** Web: tanpa iklan. */
export const siapkanIklan = async () => false;
export const perluPilihanPrivasi = async () => false;
export const bukaPilihanPrivasi = async () => {};
export type HasilIklan = 'selesai' | 'dilewati' | 'gagal';
export const tontonIklan = async (): Promise<HasilIklan> => 'gagal';
