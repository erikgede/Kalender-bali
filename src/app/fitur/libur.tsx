import { useMemo, useState } from 'react';
import { BarisTanggal, hariPendek } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { KelompokBulan, kelompokkanPerBulan } from '@/komponen/KelompokBulan';
import { Catatan, Segmen } from '@/komponen/ui';
import { dariKunci, nomorHari } from '@/mesin';
import { LIBUR } from '@/mesin/data/libur';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';

const TAHUN = [...new Set(LIBUR.map((l) => l.tanggal.slice(0, 4)))];

export default function Libur() {
  const { hariIni } = useKalender();
  const t = useTema();
  const PILIH = ['Mendatang', ...TAHUN];
  const [mode, setMode] = useState('Mendatang');
  const daftar = useMemo(() => {
    const n0 = nomorHari(hariIni);
    return LIBUR.map((l) => ({ l, tg: dariKunci(l.tanggal)! })).filter((x) =>
      mode === 'Mendatang' ? nomorHari(x.tg) >= n0 && nomorHari(x.tg) < n0 + 366 : x.l.tanggal.startsWith(mode),
    );
  }, [mode, hariIni]);
  return (
    <LayarFitur judul="Hari libur nasional" sub="Libur nasional dan cuti bersama">
      <Segmen pilihan={PILIH} nilai={mode} ubah={setMode} />
      <Catatan>Sumber: SKB 3 Menteri 2026 dan 2027 (setneg.go.id). Libur khusus daerah Bali, seperti Galungan, belum dimasukkan.</Catatan>
      <KelompokBulan
        grup={kelompokkanPerBulan(daftar, (x) => x.tg)}
        render={(x, akhir) => (
          <BarisTanggal
            key={x.l.tanggal + x.l.nama}
            tanggal={x.tg}
            bawahAngka={hariPendek(x.tg)}
            judul={x.l.nama}
            lencana={x.l.cutiBersama ? { teks: 'Cuti bersama', warna: t.w.abu } : { teks: 'Libur', warna: t.w.merah, isi: true }}
            akhir={akhir}
          />
        )}
      />
    </LayarFitur>
  );
}
