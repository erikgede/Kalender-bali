/**
 * SEMENTARA tanpa Google Play Billing (13 Des), lihat catatan di iklan.ts. Kode asli (expo-iap): commit 288decd, src/monetisasi/beli.ts.
 */
/** Web: tidak ada pembelian. */
export interface Harga {
  sekali?: string;
  bulanan?: string;
}
export const pantauPembelian = (_b: (p: boolean) => void, _g: (s: string) => void) => () => {};
export const cekPremium = async (): Promise<boolean | null> => null;
export const pulihkan = async (): Promise<boolean | null> => null;
export const ambilHarga = async (): Promise<Harga> => ({});
export const beli = async (_j: 'sekali' | 'bulanan') => {
  throw new Error('Tidak tersedia di web');
};
export const kelolaLangganan = async () => {};
