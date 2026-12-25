import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { pantauIzin } from '@/pengingat/izin';
import { usePengaturan } from '@/state/pengaturan';
import { useKalender } from '@/state/kalender';
import { SANDYA_TAMPIL } from '@/toko';
import { aturJadwalSandya, pantauBerbunyiDiDepan, pantauKetukan } from './jadwal';
import { putarDiLayarTerbuka } from './pemutar-aktif';

/** Menjadwalkan ulang alarm Tri Sandya saat pengaturan/bahasa berubah, dan membuka pemutar saat notifikasi diketuk. */
export function SinkronSandya() {
  const { triSandya, bahasa } = usePengaturan();
  const { bukaFitur, setLembar } = useKalender();
  const kunci = JSON.stringify({ ...triSandya, volume: 0 });

  const atur = useRef(() => {});
  atur.current = () => void aturJadwalSandya(triSandya).catch(() => {});
  useEffect(() => pantauIzin(() => atur.current()), []);
  useEffect(() => {
    atur.current();
    // Volume pemutar tidak memengaruhi jadwal.
  }, [kunci, bahasa]);

  useEffect(() => {
    if (!SANDYA_TAMPIL) return;
    const buka = () =>
      setTimeout(() => {
        setLembar(null); // lembar penjelasan ada di atas semua layar, jadi pemutar akan tertutup olehnya
        // Layar sudah terbuka: pakai pemutar itu, supaya tidak ada dua rekaman yang berbunyi bersamaan.
        if (putarDiLayarTerbuka()) router.dismissTo('/fitur/tri-sandya');
        else bukaFitur('/fitur/tri-sandya?putar=1', null);
      }, 0);
    const a = pantauKetukan(buka);
    // Alarm berbunyi saat aplikasi terbuka: langsung buka pemutar dan putar sampai habis.
    const b = pantauBerbunyiDiDepan(buka);
    return () => {
      a();
      b();
    };
  }, [bukaFitur, setLembar]);
  return null;
}
