import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { hariIni, tambahHari, type Tanggal } from '@/mesin';

export type ModeRing = '3' | '10';
export type Panel = 'cari' | 'atur' | null;

interface NilaiKalender {
  /** Selisih hari dari hari ini yang sedang dilihat di beranda. */
  geser: number;
  setGeser: (n: number | ((n: number) => number)) => void;
  tanggal: Tanggal;
  hariIni: Tanggal;
  ring: ModeRing;
  setRing: (r: ModeRing) => void;
  /** Panel mengambang di atas dock (Cari / Pengaturan). */
  panel: Panel;
  setPanel: (p: Panel) => void;
  menu: boolean;
  setMenu: (b: boolean) => void;
  tambah: boolean;
  setTambah: (b: boolean) => void;
}

const Ctx = createContext<NilaiKalender | null>(null);
const KUNCI_RING = 'kb-ring';

export function PenyediaKalender({ children }: { children: ReactNode }) {
  const [geser, setGeser] = useState(0);
  const [ring, setRingState] = useState<ModeRing>('3');
  const [hari, setHari] = useState(() => hariIni());
  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState(false);
  const [tambah, setTambah] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KUNCI_RING)
      .then((v) => v === '10' && setRingState('10'))
      .catch(() => {});
    // Ganti tanggal saat lewat tengah malam.
    const t = setInterval(() => {
      const h = hariIni();
      setHari((lama) => (lama.hari === h.hari && lama.bulan === h.bulan && lama.tahun === h.tahun ? lama : h));
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  const setRing = useCallback((r: ModeRing) => {
    setRingState(r);
    AsyncStorage.setItem(KUNCI_RING, r).catch(() => {});
  }, []);

  const nilai = useMemo<NilaiKalender>(
    () => ({
      geser,
      setGeser,
      tanggal: tambahHari(hari, geser),
      hariIni: hari,
      ring,
      setRing,
      panel,
      setPanel,
      menu,
      setMenu,
      tambah,
      setTambah,
    }),
    [geser, hari, ring, setRing, panel, menu, tambah],
  );
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useKalender() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKalender harus di dalam PenyediaKalender');
  return v;
}
