/** Web: tanpa iklan. */
export const siapkanIklan = async () => false;
export const perluPilihanPrivasi = async () => false;
export const bukaPilihanPrivasi = async () => {};
export type HasilIklan = 'selesai' | 'dilewati' | 'gagal';
export const tontonIklan = async (): Promise<HasilIklan> => 'gagal';
