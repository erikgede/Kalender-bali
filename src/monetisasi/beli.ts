import { MONETISASI_AKTIF, PRODUK } from './atur';

/*
 * Pembelian Google Play (expo-iap): beli sekali & langganan bulanan bebas iklan.
 * Tanpa server: status dicek di HP dari daftar pembelian Play (cukup untuk app gratis kecil;
 * risiko diakali di HP yang di-root diterima).
 */
type Iap = typeof import('expo-iap');
let iap: Iap | null | undefined;
function modul(): Iap | null {
  if (!MONETISASI_AKTIF) return null;
  if (iap === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      iap = require('expo-iap') as Iap;
    } catch {
      iap = null; // modul native tidak ada / gagal dimuat: app tetap jalan tanpa fitur ini
    }
  }
  return iap;
}

const ID_PREMIUM = [PRODUK.sekali, PRODUK.bulanan];

export interface Harga {
  sekali?: string;
  bulanan?: string;
}

let sambung: Promise<boolean> | null = null;
function tersambung(m: Iap): Promise<boolean> {
  sambung ??= Promise.resolve()
    .then(() => m.initConnection())
    .then(() => true)
    .catch(() => {
      sambung = null; // coba lagi lain kali (mis. Play Store belum siap)
      return false;
    });
  return sambung;
}

/**
 * Pantau pembelian: tiap pembelian bebas iklan yang lunas diakui (wajib dalam 3 hari,
 * kalau tidak Google mengembalikan uangnya) lalu `berubah(true)` dipanggil.
 */
export function pantauPembelian(berubah: (premium: boolean) => void, gagal: (pesan: string) => void): () => void {
  const m = modul();
  if (!m) return () => {};
  let a: { remove: () => void };
  let b: { remove: () => void };
  try {
  a = m.purchaseUpdatedListener(async (p) => {
    if (!ID_PREMIUM.includes(p.productId)) return;
    if (p.purchaseState !== 'purchased') return; // 'pending' (mis. bayar di minimarket) menunggu lunas
    await m.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
    berubah(true);
  });
  b = m.purchaseErrorListener((e) => {
    if (e.code === m.ErrorCode.UserCancelled) return;
    gagal(e.message);
  });
  } catch {
    return () => {};
  }
  return () => {
    a.remove();
    b.remove();
  };
}

/**
 * Cek ulang ke Play: masih punya beli sekali atau langganan aktif?
 * null = tidak bisa dicek (offline / Play tidak ada) -> pakai status tersimpan.
 */
export async function cekPremium(): Promise<boolean | null> {
  const m = modul();
  if (!m || !(await tersambung(m))) return null;
  try {
    const daftar = await m.getAvailablePurchases();
    let ada = false;
    for (const p of daftar) {
      if (!ID_PREMIUM.includes(p.productId) || p.purchaseState !== 'purchased') continue;
      ada = true;
      // Pembelian yang belum sempat diakui (app tertutup saat membayar).
      if ('isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid === false)
        await m.finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
    }
    return ada;
  } catch {
    return null;
  }
}

/** "Pulihkan pembelian" (HP baru / pasang ulang). */
export async function pulihkan(): Promise<boolean | null> {
  const m = modul();
  if (!m || !(await tersambung(m))) return null;
  await m.restorePurchases().catch(() => {});
  return cekPremium();
}

type Langganan = { id: string; displayPrice: string; subscriptionOffers?: { offerTokenAndroid?: string | null; displayPrice: string }[] };

export async function ambilHarga(): Promise<Harga> {
  const m = modul();
  if (!m || !(await tersambung(m))) return {};
  const h: Harga = {};
  try {
    const a = await m.fetchProducts({ skus: [PRODUK.sekali], type: 'in-app' });
    h.sekali = (a as { displayPrice: string }[] | null)?.[0]?.displayPrice;
  } catch {}
  try {
    const b = (await m.fetchProducts({ skus: [PRODUK.bulanan], type: 'subs' })) as Langganan[] | null;
    const s = b?.[0];
    h.bulanan = s?.subscriptionOffers?.[0]?.displayPrice ?? s?.displayPrice;
  } catch {}
  return h;
}

/** Mulai pembayaran. Hasilnya datang lewat pantauPembelian. */
export async function beli(jenis: 'sekali' | 'bulanan'): Promise<void> {
  const m = modul();
  if (!m || !(await tersambung(m))) throw new Error('Google Play tidak tersedia');
  if (jenis === 'sekali') {
    await m.requestPurchase({ type: 'in-app', request: { google: { skus: [PRODUK.sekali] } } });
    return;
  }
  const b = (await m.fetchProducts({ skus: [PRODUK.bulanan], type: 'subs' })) as Langganan[] | null;
  const token = b?.[0]?.subscriptionOffers?.find((o) => o.offerTokenAndroid)?.offerTokenAndroid;
  if (!token) throw new Error('Paket bulanan belum tersedia');
  await m.requestPurchase({
    type: 'subs',
    request: { google: { skus: [PRODUK.bulanan], subscriptionOffers: [{ sku: PRODUK.bulanan, offerToken: token }] } },
  });
}

/** Buka halaman Langganan di Play Store (batalkan / ubah). */
export async function kelolaLangganan(): Promise<void> {
  const m = modul();
  if (!m) return;
  await m.deepLinkToSubscriptions({ skuAndroid: PRODUK.bulanan, packageNameAndroid: 'id.blibali.kalenderbali' }).catch(() => {});
}
