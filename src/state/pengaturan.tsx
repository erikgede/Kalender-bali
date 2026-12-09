import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { aturBahasa, type Bahasa } from '@/bahasa';
import { rapikanSandya, SANDYA_BAWAAN, type PengaturanSandya } from '@/sandya/rencana';

export type JenisPengingat =
  | 'Kajeng Kliwon'
  | 'Purnama'
  | 'Tilem'
  | 'Tumpek'
  | 'Buda Cemeng'
  | 'Anggara Kasih'
  | 'Hari raya besar'
  | 'Otonan dan odalan saya';

export const SEMUA_PENGINGAT: JenisPengingat[] = [
  'Kajeng Kliwon',
  'Purnama',
  'Tilem',
  'Tumpek',
  'Buda Cemeng',
  'Anggara Kasih',
  'Hari raya besar',
  'Otonan dan odalan saya',
];

export interface Pengaturan {
  bahasa: Bahasa;
  tema: 'Gelap' | 'Terang';
  huruf: 'A' | 'A+' | 'A++';
  animasi: boolean;
  /** Titik kuning rahinan di bawah tanggal pada mode bulan. */
  indikatorRahinan: boolean;
  /** Titik merah (dan angka merah) libur nasional & cuti bersama pada mode bulan. */
  indikatorLibur: boolean;
  ejaan: 'Kliwon' | 'Keliwon';
  notifikasi: boolean;
  pengingat: JenisPengingat[];
  waktuPengingat: 'H-1 18.00' | 'Hari H 06.00' | 'Keduanya';
  /** Penanda kapan petunjuk gestur terakhir diatur ulang. */
  petunjukUlang: number;
  /** Alarm Puja Tri Sandya (pagi, siang, sore) dan pemutarnya. */
  triSandya: PengaturanSandya;
}

const BAWAAN: Pengaturan = {
  bahasa: 'id',
  tema: 'Gelap',
  huruf: 'A',
  animasi: true,
  indikatorRahinan: true,
  indikatorLibur: true,
  ejaan: 'Kliwon',
  notifikasi: true,
  pengingat: ['Kajeng Kliwon', 'Purnama', 'Tilem', 'Hari raya besar', 'Otonan dan odalan saya'],
  waktuPengingat: 'H-1 18.00',
  petunjukUlang: 0,
  triSandya: SANDYA_BAWAAN,
};

interface Nilai extends Pengaturan {
  ubah: (p: Partial<Pengaturan>) => void;
  kurangiGerak: boolean;
  siap: boolean;
}

const Ctx = createContext<Nilai | null>(null);
const KUNCI = 'kb-pengaturan';

export function PenyediaPengaturan({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Pengaturan>(BAWAAN);
  const [siap, setSiap] = useState(false);
  const [kurangiGerak, setKurangiGerak] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KUNCI)
      .then(
        (v) =>
          v &&
          setP((lama) => {
            const simpan = JSON.parse(v);
            return { ...lama, ...simpan, triSandya: rapikanSandya(simpan.triSandya) };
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
