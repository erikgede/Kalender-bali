import { useEffect } from 'react';
import { usePengaturan } from '@/state/pengaturan';
import { useKalender } from '@/state/kalender';
import { SANDYA_TAMPIL } from '@/toko';
import { aturJadwalSandya, pantauBerbunyiDiDepan, pantauKetukan } from './jadwal';

/** Menjadwalkan ulang alarm Tri Sandya saat pengaturan/bahasa berubah, dan membuka pemutar saat notifikasi diketuk. */
export function SinkronSandya() {
  const { triSandya, bahasa } = usePengaturan();
  const { bukaFitur } = useKalender();
  const kunci = JSON.stringify({ ...triSandya, volume: 0 });

  useEffect(() => {
    aturJadwalSandya(triSandya).catch(() => {});
    // Volume pemutar tidak memengaruhi jadwal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, bahasa]);

  useEffect(() => {
    if (!SANDYA_TAMPIL) return;
    const buka = () => setTimeout(() => bukaFitur('/fitur/tri-sandya?putar=1', null), 0);
    const a = pantauKetukan(buka);
    // Alarm berbunyi saat aplikasi terbuka: langsung buka pemutar dan putar sampai habis.
    const b = pantauBerbunyiDiDepan(buka);
    return () => {
      a();
      b();
    };
  }, [bukaFitur]);
  return null;
}
