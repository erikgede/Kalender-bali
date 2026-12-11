import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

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
  /** Ganti seluruh daftar (impor cadangan). */
  ganti: (d: ItemMilik[]) => void;
}

const Ctx = createContext<Nilai | null>(null);
const KUNCI = 'kb-milik';

export function PenyediaMilik({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<ItemMilik[]>([]);
  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then((v) => v && setDaftar(JSON.parse(v)))
      .catch(() => {});
  }, []);
  const simpan = useCallback((f: (d: ItemMilik[]) => ItemMilik[]) => {
    setDaftar((d) => {
      const baru = f(d);
      AsyncStorage.setItem(KUNCI, JSON.stringify(baru)).catch(() => {});
      return baru;
    });
  }, []);
  const nilai = useMemo<Nilai>(
    () => ({
      daftar,
      tambah: (i) => simpan((d) => [...d, { ...i, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]),
      hapus: (id) => simpan((d) => d.filter((x) => x.id !== id)),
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
