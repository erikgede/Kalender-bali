import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { aturBahasa } from '@/bahasa';
import { BAWAAN, pindahkanPengaturanLama, type Pengaturan } from './pengaturan-dasar';
import { rapikanSandya } from '@/sandya/rencana';

export { SEMUA_PENGINGAT, PENGINGAT_RAHINAN, BAWAAN } from './pengaturan-dasar';
export type { JenisPengingat, Pengaturan } from './pengaturan-dasar';

interface Nilai extends Pengaturan {
  ubah: (p: Partial<Pengaturan>) => void;
  kurangiGerak: boolean;
  siap: boolean;
}

const Ctx = createContext<Nilai | null>(null);
const KUNCI = 'kb-pengaturan';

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

  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then(
        (v) =>
          v &&
          setP((lama) => {
            const simpan = JSON.parse(v);
            return { ...lama, ...simpan, ...pindahkanPengaturanLama(simpan), triSandya: rapikanSandya(simpan.triSandya) };
          }),
      )
      .catch(() => {})
      .finally(() => setSiap(true));
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setKurangiGerak)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setKurangiGerak);
    return () => sub.remove();
  }, []);

  const ubah = useCallback((d: Partial<Pengaturan>) => {
    setP((lama) => {
      const baru = { ...lama, ...d };
      AsyncStorage.setItem(KUNCI, JSON.stringify(baru)).catch(() => {});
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
