import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Text, View } from 'react-native';
import { tr } from '@/bahasa';
import { Baris, Saklar } from '@/komponen/ui';
import { mintaIzin } from '@/sandya/jadwal';
import { useMilik } from '@/state/milik';
import { useEja, usePengaturan, type Pengaturan } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { pengingatTersedia, statusIzin } from './jadwal';
import { adaKategoriNyala } from './rencana';
import { jadwalkanUlangPengingat } from './Sinkron';

/** Izin notifikasi HP, diperiksa ulang setiap aplikasi kembali ke depan (mis. setelah dari pengaturan HP). */
export function useIzinNotifikasi() {
  const [izin, setIzin] = useState<'ya' | 'belum' | 'tolak' | null>(null);
  const cek = useCallback(() => {
    if (!pengingatTersedia) return;
    statusIzin().then(setIzin).catch(() => {});
  }, []);
  useEffect(() => {
    cek();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && cek());
    return () => sub.remove();
  }, [cek]);
  const minta = useCallback(async () => {
    if (!pengingatTersedia) return;
    if ((await statusIzin()) === 'tolak') {
      Linking.openSettings().catch(() => {});
      return;
    }
    await mintaIzin();
    cek();
    jadwalkanUlangPengingat();
  }, [cek]);
  return { izin, minta };
}

/**
 * Tiga sakelar kategori pengingat yang berdiri sendiri: rahinan, otonan & piodalan, libur nasional.
 * Dipakai di Pengaturan dan di layar Pengingat. Menyalakan salah satunya meminta izin notifikasi bila belum.
 */
export function SakelarKategori({ akhir }: { akhir?: boolean }) {
  const p = usePengaturan();
  const t = useTema();
  const eja = useEja();
  const { daftar } = useMilik();
  const { izin, minta } = useIzinNotifikasi();

  const ubah = (d: Partial<Pengaturan>, nyala: boolean) => {
    p.ubah(d);
    if (nyala && izin !== 'ya') minta();
  };

  const pilihan = p.pengingat.filter((j) => j !== 'Otonan dan odalan saya');
  const subRahinan = !pilihan.length
    ? tr('Belum ada rahinan dipilih')
    : pilihan.length <= 3
      ? pilihan.map((j) => eja(tr(j))).join(', ')
      : `${pilihan.slice(0, 2).map((j) => eja(tr(j))).join(', ')} ${tr('+{n} lainnya', { n: pilihan.length - 2 })}`;
  const subOtonan = daftar.length ? tr('{n} tersimpan', { n: daftar.length }) : tr('Belum ada yang disimpan');
  const perluIzin = pengingatTersedia && izin && izin !== 'ya' && adaKategoriNyala(p);

  return (
    <>
      {perluIzin ? (
        <Baris
          judul={izin === 'tolak' ? 'Notifikasi dimatikan di HP' : 'Izinkan notifikasi'}
          sub={izin === 'tolak' ? 'Ketuk untuk membuka pengaturan HP' : 'Supaya pengingat bisa muncul'}
          kiri={<View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.w.tilem, marginRight: 4 }} />}
          kanan={<Text style={{ color: t.w.amber, fontSize: t.fs(15), fontWeight: '600' }}>{tr(izin === 'tolak' ? 'Buka' : 'Izinkan')}</Text>}
          onPress={minta}
        />
      ) : null}
      <Baris
        judul="Rahinan"
        sub={subRahinan}
        kanan={<Saklar label="Notifikasi rahinan" nyala={p.notifikasi} ubah={(b) => ubah({ notifikasi: b }, b)} />}
      />
      <Baris
        judul="Otonan & piodalan"
        sub={subOtonan}
        kanan={<Saklar label="Notifikasi otonan & piodalan" nyala={p.notifOtonan} ubah={(b) => ubah({ notifOtonan: b }, b)} />}
      />
      <Baris
        judul="Libur nasional"
        sub="Termasuk cuti bersama"
        akhir={akhir}
        kanan={<Saklar label="Notifikasi libur nasional" nyala={p.notifLibur} ubah={(b) => ubah({ notifLibur: b }, b)} />}
      />
    </>
  );
}
