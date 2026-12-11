import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { hariIni, tambahHari, type Tanggal } from '@/mesin';

export type ModeRing = '3' | '10';
export type Panel = 'cari' | 'atur' | null;
/** Lapisan asal sebuah layar fitur, dibuka lagi saat menekan Kembali. */
export type Asal = 'menu' | 'tambah' | 'cari' | 'atur' | null;
/** Isi lembar penjelasan singkat rahinan (lihat komponen/LembarRahinan). */
export interface InfoLembar {
  /** Nama rahinan/libur seperti dari mesin, atau nama entri kamus. */
  nama: string;
  /** Kunci entri di src/penjelasan/isi.ts ('libur' untuk kartu libur); bila kosong dicari dari nama. */
  kunci?: string;
  /** Tanggal rahinan; bila kosong (dari Kamus) ditampilkan tanggal berikutnya. */
  tanggal?: Tanggal;
  libur?: 'Libur nasional' | 'Cuti bersama';
  /** Semua rahinan pada tanggal yang sama (pilihan di atas lembar bila lebih dari satu). */
  semua?: string[];
  /** Dibuka dari mode bulan: tombol bawah bertuliskan "Lihat ring" (membuka tanggal itu di beranda). */
  lihatRing?: boolean;
}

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
  /** Buka layar fitur sambil mengingat lapisan asalnya (menu ☰, panel +, Cari, Pengaturan). */
  bukaFitur: (ke: Href, asal: Asal) => void;
  /** Kembali satu langkah: tutup layar fitur dan buka lagi lapisan asalnya. */
  kembali: () => void;
  /** Pulang ke beranda dan lupakan semua asal. */
  keBeranda: () => void;
  /** Lembar penjelasan singkat rahinan yang sedang terbuka. */
  lembar: InfoLembar | null;
  setLembar: (l: InfoLembar | null) => void;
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
  const [lembar, setLembar] = useState<InfoLembar | null>(null);
  const asal = useRef<Asal[]>([]);

  const bukaUlang = useCallback((a: Asal) => {
    if (a === 'menu') setMenu(true);
    else if (a === 'tambah') setTambah(true);
    else if (a === 'cari' || a === 'atur') setPanel(a);
  }, []);

  const bukaFitur = useCallback((ke: Href, a: Asal) => {
    setMenu(false);
    setTambah(false);
    setPanel(null);
    asal.current.push(a);
    router.push(ke);
  }, []);

  const kembali = useCallback(() => {
    const a = asal.current.pop() ?? null;
    if (router.canGoBack()) router.back();
    else router.replace('/');
    bukaUlang(a);
  }, [bukaUlang]);

  const keBeranda = useCallback(() => {
    asal.current = [];
    setLembar(null);
    setGeser(0);
    setPanel(null);
    setMenu(false);
    setTambah(false);
    router.dismissTo('/');
  }, []);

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
      bukaFitur,
      kembali,
      keBeranda,
      lembar,
      setLembar,
    }),
    [geser, hari, ring, setRing, panel, menu, tambah, bukaFitur, kembali, keBeranda, lembar],
  );
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useKalender() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKalender harus di dalam PenyediaKalender');
  return v;
}
