import { MONETISASI_AKTIF, UNIT_IKLAN_BERHADIAH } from './atur';

/*
 * Iklan berhadiah AdMob + persetujuan UMP (wajib untuk pengguna di Eropa/UK/Swiss).
 * Modul native dimuat dengan require() hanya bila monetisasi aktif,
 * supaya build tanpa monetisasi tidak pernah menyentuhnya.
 */
type Ads = typeof import('react-native-google-mobile-ads');
let ads: Ads | null | undefined;
function modul(): Ads | null {
  if (!MONETISASI_AKTIF) return null;
  if (ads === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      ads = require('react-native-google-mobile-ads') as Ads;
    } catch {
      ads = null; // modul native tidak ada / gagal dimuat: app tetap jalan tanpa fitur ini
    }
  }
  return ads;
}

let siap: Promise<boolean> | null = null;

/**
 * Minta persetujuan (formulir hanya muncul bila wajib, mis. di Eropa) lalu nyalakan SDK.
 * Hasil: boleh meminta iklan atau tidak.
 */
export function siapkanIklan(): Promise<boolean> {
  const m = modul();
  if (!m) return Promise.resolve(false);
  siap ??= (async () => {
    try {
      await m.AdsConsent.requestInfoUpdate();
      const info = await m.AdsConsent.loadAndShowConsentFormIfRequired();
      if (!info.canRequestAds) return false;
      await m.default().setRequestConfiguration({
        // Aplikasi untuk umum 13+: iklan rating dewasa ditolak.
        maxAdContentRating: m.MaxAdContentRating.T,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
      });
      await m.default().initialize();
      return true;
    } catch {
      return false;
    }
  })();
  return siap;
}

/** Perlu tombol "Pilihan privasi iklan" (pengguna Eropa wajib bisa mengubah persetujuan). */
export async function perluPilihanPrivasi(): Promise<boolean> {
  const m = modul();
  if (!m) return false;
  try {
    const info = await m.AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === m.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

export async function bukaPilihanPrivasi(): Promise<void> {
  const m = modul();
  if (!m) return;
  await m.AdsConsent.showPrivacyOptionsForm().catch(() => {});
}

export type HasilIklan = 'selesai' | 'dilewati' | 'gagal';

/**
 * Tampilkan iklan berhadiah.
 * 'selesai' = ditonton sampai hadiah diberikan; 'dilewati' = ditutup sebelum selesai;
 * 'gagal' = tidak ada iklan / tanpa internet / tanpa persetujuan (fitur tetap dibuka, pengguna tidak dihukum).
 */
export async function tontonIklan(): Promise<HasilIklan> {
  const m = modul();
  if (!m || !(await siapkanIklan())) return 'gagal';
  const unit = UNIT_IKLAN_BERHADIAH || m.TestIds.REWARDED;
  const iklan = m.RewardedAd.createForAdRequest(unit);
  return new Promise<HasilIklan>((selesai) => {
    let dapat = false;
    let beres = false;
    const lepas: (() => void)[] = [];
    const akhiri = (h: HasilIklan) => {
      if (beres) return;
      beres = true;
      clearTimeout(waktu);
      lepas.forEach((f) => f());
      selesai(h);
    };
    // Iklan tidak termuat dalam 10 detik: jangan buat pengguna menunggu.
    const waktu = setTimeout(() => akhiri('gagal'), 10000);
    lepas.push(
      iklan.addAdEventListener(m.RewardedAdEventType.LOADED, () => {
        clearTimeout(waktu);
        iklan.show().catch(() => akhiri('gagal'));
      }),
      iklan.addAdEventListener(m.RewardedAdEventType.EARNED_REWARD, () => {
        dapat = true;
      }),
      iklan.addAdEventListener(m.AdEventType.CLOSED, () => akhiri(dapat ? 'selesai' : 'dilewati')),
      iklan.addAdEventListener(m.AdEventType.ERROR, () => akhiri('gagal')),
    );
    iklan.load();
  });
}
