import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { dariKunci, hariIni, keKunci, nomorHari } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { useEja, usePengaturan } from '@/state/pengaturan';
import { aturJadwalPengingat, pantauKetukanPengingat } from './jadwal';
import { rencanaPengingat } from './rencana';

let paksa: (() => void) | null = null;
/** Jadwalkan ulang sekarang (mis. setelah izin notifikasi baru diberikan). */
export function jadwalkanUlangPengingat() {
  paksa?.();
}

/**
 * Menjaga jendela notifikasi pengingat (rahinan, otonan/piodalan, libur) tetap terisi: dihitung ulang saat
 * pengaturan, bahasa, ejaan, atau daftar otonan berubah, dan saat aplikasi dibuka pada hari yang berbeda.
 */
export function SinkronPengingat() {
  const p = usePengaturan();
  const { daftar } = useMilik();
  const eja = useEja();
  const { keBeranda, setGeser } = useKalender();
  const kunci = JSON.stringify([p.notifikasi, p.notifOtonan, p.notifLibur, p.pengingat, p.waktuPengingat, p.bahasa, p.ejaan, daftar]);
  const terakhir = useRef('');
  const atur = useRef<() => void>(() => {});

  atur.current = () => {
    terakhir.current = `${kunci}|${keKunci(hariIni())}`;
    aturJadwalPengingat(rencanaPengingat(new Date(), p, daftar, eja)).catch(() => {});
  };

  useEffect(() => {
    atur.current();
  }, [kunci]);

  useEffect(() => {
    paksa = () => atur.current();
    const sub = AppState.addEventListener('change', (s) => {
      // Hari berganti sejak penjadwalan terakhir: geser jendela ke depan.
      if (s === 'active' && !terakhir.current.endsWith(`|${keKunci(hariIni())}`)) atur.current();
    });
    return () => {
      paksa = null;
      sub.remove();
    };
  }, []);

  useEffect(
    () =>
      pantauKetukanPengingat((k) => {
        const t = dariKunci(k);
        if (!t) return;
        setTimeout(() => {
          keBeranda();
          setGeser(nomorHari(t) - nomorHari(hariIni()));
        }, 0);
      }),
    [keBeranda, setGeser],
  );
  return null;
}
