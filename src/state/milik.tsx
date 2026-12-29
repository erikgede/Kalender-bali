import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { KUNCI_SIMPAN, bacaMilik, gabungMilikAwal, urutkanMilik } from './simpanan';

/** Otonan (dari tanggal lahir) atau odalan pura (saptawara + wuku). Keduanya berulang tiap 210 hari. */
export interface ItemMilik {
  id: string;
  jenis: 'otonan' | 'odalan';
  nama: string;
  /** Indeks pawukon 0–209 yang diulang. */
  indeks: number;
  /** Otonan: tanggal lahir YYYY-MM-DD. */
  lahir?: string;
}

interface Nilai {
  daftar: ItemMilik[];
  tambah: (i: Omit<ItemMilik, 'id'>) => void;
  hapus: (id: string) => void;
  /** Urungkan hapus: item kembali ke urutan semula. */
  kembalikan: (i: ItemMilik, posisi: number) => void;
  /** Simpan urutan baru (daftar id lengkap, hasil seret). Item yang tidak disebut tetap ada, di akhir. */
  urutkan: (id: string[]) => void;
  /** Ganti seluruh daftar (impor cadangan). */
  ganti: (d: ItemMilik[]) => void;
}

const Ctx = createContext<Nilai | null>(null);
const KUNCI = KUNCI_SIMPAN.milik;

export function PenyediaMilik({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<ItemMilik[]>([]);
  // Sebelum data tersimpan selesai dibaca, jangan menulis: daftar masih kosong dan akan menimpa otonan lama.
  // Yang ditambah di saat itu digabung setelah data lama terbaca. Data yang tak terbaca tidak pernah ditimpa.
  const dimuat = useRef(false);
  const rusak = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then((v) => {
        const lama = bacaMilik(v);
        if (lama === null) {
          rusak.current = true;
          return;
        }
        dimuat.current = true;
        setDaftar((d) => {
          const g = gabungMilikAwal(lama, d);
          if (d.length) AsyncStorage.setItem(KUNCI, JSON.stringify(g)).catch(() => {});
          return g;
        });
      })
      .catch(() => {});
  }, []);
  const simpan = useCallback((f: (d: ItemMilik[]) => ItemMilik[]) => {
    setDaftar((d) => {
      const baru = f(d);
      if (dimuat.current && !rusak.current) AsyncStorage.setItem(KUNCI, JSON.stringify(baru)).catch(() => {});
      return baru;
    });
  }, []);
  const nilai = useMemo<Nilai>(
    () => ({
      daftar,
      tambah: (i) => simpan((d) => [...d, { ...i, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]),
      hapus: (id) => simpan((d) => d.filter((x) => x.id !== id)),
      kembalikan: (i, posisi) =>
        simpan((d) => (d.some((x) => x.id === i.id) ? d : [...d.slice(0, posisi), i, ...d.slice(posisi)])),
      urutkan: (id) => simpan((d) => urutkanMilik(d, id)),
      ganti: (baru) => simpan(() => baru),
    }),
    [daftar, simpan],
  );
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useMilik() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useMilik harus di dalam PenyediaMilik');
  return v;
}
