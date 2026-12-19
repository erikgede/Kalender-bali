import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Keyboard } from 'react-native';
import { hariIni, nomorHari, samaTanggal, tambahHari, type Tanggal } from '@/mesin';
import { KUNCI_SIMPAN } from './simpanan';

export type ModeRing = '3' | '10';
export type Panel = 'cari' | 'atur' | null;
/** Lapisan asal sebuah layar fitur (tetap terbuka di bawah layar fitur, jadi terlihat lagi saat Kembali). */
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
  /** Dibuka dari daftar kartu rahinan yang terbuka: lembar tampil DI ATAS daftar, dan saat ditutup daftar tetap
   *  terbuka di posisi gulir yang sama (pemilik 18 Des). `tutupDaftar` menutup daftar bila pengguna pindah tanggal. */
  dariDaftar?: boolean;
  tutupDaftar?: () => void;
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
  /** Kembali satu langkah: tutup layar fitur; lapisan asalnya masih terbuka di bawah. */
  kembali: () => void;
  /** Pulang ke beranda dan lupakan semua asal. */
  keBeranda: () => void;
  /** Lembar penjelasan singkat rahinan yang sedang terbuka. */
  lembar: InfoLembar | null;
  setLembar: (l: InfoLembar | null) => void;
  /** Penutup pop-out tanggal yang sedang terbuka (beranda/bulan), supaya dock ikut redup & ketukannya menutup pop-out. */
  tutupPopout: (() => void) | null;
  setTutupPopout: (f: (() => void) | null) => void;
}

const Ctx = createContext<NilaiKalender | null>(null);
const KUNCI_RING = KUNCI_SIMPAN.ring;

export function PenyediaKalender({ children }: { children: ReactNode }) {
  const [geser, setGeser] = useState(0);
  const [ring, setRingState] = useState<ModeRing>('3');
  const [hari, setHari] = useState(() => hariIni());
  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState(false);
  const [tambah, setTambah] = useState(false);
  const [lembar, setLembar] = useState<InfoLembar | null>(null);
  const [tutupPopout, setTutupPopoutState] = useState<(() => void) | null>(null);
  const setTutupPopout = useCallback((f: (() => void) | null) => setTutupPopoutState(() => f), []);
  // Layar fitur dibuka DI ATAS lapisan asalnya (menu ☰, panel +, Cari, Pengaturan) tanpa menutupnya dulu.
  // Dulu lapisan ditutup sebelum pindah layar, sehingga ring/bulan sempat terlihat sepersekian detik.
  // Karena lapisan tetap terbuka di bawah, semua jalan kembali (tombol Kembali, geser dari tepi kiri,
  // tombol back Android, back browser) otomatis kembali ke lapisan itu.
  const bukaFitur = useCallback((ke: Href, _asal: Asal) => {
    Keyboard.dismiss();
    router.push(ke);
  }, []);

  const kembali = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);

  const keBeranda = useCallback(() => {
    setLembar(null);
    setGeser(0);
    setPanel(null);
    setMenu(false);
    setTambah(false);
    router.dismissTo('/');
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KUNCI_RING)
      .then(() => setRingState('3')) // mode bubble/10 ring dihapus 18 Des
      .catch(() => {});
  }, []);

  // Ganti tanggal saat lewat tengah malam (cek tiap 30 dtk, dan saat app kembali dibuka dari latar belakang).
  // Sedang melihat hari ini (geser 0): ikut pindah ke hari baru. Sedang melihat tanggal lain: tanggal itu tetap,
  // geser disesuaikan supaya tidak ikut bergeser satu hari.
  const hariRef = useRef(hari);
  useEffect(() => {
    const cek = () => {
      const h = hariIni();
      const lama = hariRef.current;
      if (samaTanggal(lama, h)) return;
      const selisih = nomorHari(h) - nomorHari(lama);
      hariRef.current = h;
      setHari(h);
      setGeser((g) => (g === 0 ? 0 : g - selisih));
    };
    const t = setInterval(cek, 30_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && cek());
    return () => {
      clearInterval(t);
      sub.remove();
    };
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
      tutupPopout,
      setTutupPopout,
    }),
    [geser, hari, ring, setRing, panel, menu, tambah, bukaFitur, kembali, keBeranda, lembar, tutupPopout, setTutupPopout],
  );
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useKalender() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKalender harus di dalam PenyediaKalender');
  return v;
}
