import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { hariIni, tambahHari, type Tanggal } from '@/mesin';

export type ModeRing = '3' | '10';

interface NilaiKalender {
  /** Selisih hari dari hari ini yang sedang dilihat di beranda. */
  geser: number;
  setGeser: (n: number | ((n: number) => number)) => void;
  tanggal: Tanggal;
  hariIni: Tanggal;
  ring: ModeRing;
  setRing: (r: ModeRing) => void;
  /** Kurangi gerak (pengaturan sistem). */
  kurangiGerak: boolean;
}

const Ctx = createContext<NilaiKalender | null>(null);
const KUNCI_RING = 'kb-ring';

export function PenyediaKalender({ children }: { children: ReactNode }) {
  const [geser, setGeser] = useState(0);
  const [ring, setRingState] = useState<ModeRing>('3');
  const [kurangiGerak, setKurangiGerak] = useState(false);
  const [hari, setHari] = useState(() => hariIni());

  useEffect(() => {
    AsyncStorage.getItem(KUNCI_RING)
      .then((v) => v === '10' && setRingState('10'))
      .catch(() => {});
    AccessibilityInfo.isReduceMotionEnabled().then(setKurangiGerak).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setKurangiGerak);
    // Ganti tanggal saat lewat tengah malam.
    const t = setInterval(() => {
      const h = hariIni();
      setHari((lama) => (lama.hari === h.hari && lama.bulan === h.bulan && lama.tahun === h.tahun ? lama : h));
    }, 30_000);
    return () => {
      sub.remove();
      clearInterval(t);
    };
  }, []);

  const setRing = useCallback((r: ModeRing) => {
    setRingState(r);
    AsyncStorage.setItem(KUNCI_RING, r).catch(() => {});
  }, []);

  const nilai = useMemo<NilaiKalender>(
    () => ({ geser, setGeser, tanggal: tambahHari(hari, geser), hariIni: hari, ring, setRing, kurangiGerak }),
    [geser, hari, ring, setRing, kurangiGerak],
  );
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useKalender() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKalender harus di dalam PenyediaKalender');
  return v;
}
