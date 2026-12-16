import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { aturBahasa } from '@/bahasa';
import { BAWAAN, type Pengaturan } from './pengaturan-dasar';
import { KUNCI_SIMPAN, gabungPengaturan } from './simpanan';

export { SEMUA_PENGINGAT, PENGINGAT_RAHINAN, BAWAAN } from './pengaturan-dasar';
export type { JenisPengingat, Pengaturan } from './pengaturan-dasar';

interface Nilai extends Pengaturan {
  ubah: (p: Partial<Pengaturan>) => void;
  kurangiGerak: boolean;
  siap: boolean;
}

const Ctx = createContext<Nilai | null>(null);
const KUNCI = KUNCI_SIMPAN.pengaturan;

/** Bahasa awal mengikuti perangkat: Indonesia bila HP berbahasa Indonesia, selain itu Inggris
 *  (pengguna di luar negeri). Setelah pengguna memilih di Pengaturan, pilihannya yang dipakai. */
function bahasaPerangkat(): Pengaturan['bahasa'] {
  try {
    const l = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    return l.startsWith('id') || l.startsWith('in') ? 'id' : 'en';
  } catch {
    return BAWAAN.bahasa;
  }
}

export function PenyediaPengaturan({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Pengaturan>(() => ({ ...BAWAAN, bahasa: bahasaPerangkat() }));
  const [siap, setSiap] = useState(false);
  const [kurangiGerak, setKurangiGerak] = useState(false);

  // Perubahan sebelum pengaturan tersimpan selesai dibaca: diingat lalu ditumpuk di atas data lama,
  // supaya penulisan awal tidak menimpa pengaturan lama dengan nilai bawaan.
  const dimuat = useRef(false);
  const ubahanAwal = useRef<Partial<Pengaturan>>({});
  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then((v) => {
        dimuat.current = true;
        setP(() => {
          const g = gabungPengaturan({ ...BAWAAN, bahasa: bahasaPerangkat() }, v, ubahanAwal.current);
          if (Object.keys(ubahanAwal.current).length) AsyncStorage.setItem(KUNCI, JSON.stringify(g)).catch(() => {});
          return g;
        });
      })
      .catch(() => {
        dimuat.current = true;
      })
      .finally(() => setSiap(true));
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setKurangiGerak)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setKurangiGerak);
    return () => sub.remove();
  }, []);

  const ubah = useCallback((d: Partial<Pengaturan>) => {
    if (!dimuat.current) ubahanAwal.current = { ...ubahanAwal.current, ...d };
    setP((lama) => {
      const baru = { ...lama, ...d };
      if (dimuat.current) AsyncStorage.setItem(KUNCI, JSON.stringify(baru)).catch(() => {});
      return baru;
    });
  }, []);

  // Bahasa aktif diatur sebelum anak-anak dirender, supaya tr() di seluruh app ikut.
  aturBahasa(p.bahasa);
  const nilai = useMemo(() => ({ ...p, ubah, kurangiGerak, siap }), [p, ubah, kurangiGerak, siap]);
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function usePengaturan() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePengaturan harus di dalam PenyediaPengaturan');
  return v;
}

/** Ejaan pilihan pengguna untuk nama wewaran (Kliwon/Keliwon). */
export function useEja() {
  const { ejaan } = usePengaturan();
  return useCallback((s: string) => (ejaan === 'Keliwon' ? s.replace(/Kliwon/g, 'Keliwon') : s), [ejaan]);
}
