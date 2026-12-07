import { useMemo, useState } from 'react';
import { BarisTanggal, hariPendek, kapan } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { KelompokBulan, kelompokkanPerBulan } from '@/komponen/KelompokBulan';
import { Catatan, Segmen } from '@/komponen/ui';
import { hariRahinan, nomorHari } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';

export default function PurnamaTilem() {
  const { hariIni } = useKalender();
  const t = useTema();
  const [mode, setMode] = useState<'Mendatang' | 'Semua'>('Mendatang');
  const daftar = useMemo(() => {
    const awal = mode === 'Mendatang' ? hariIni : { tahun: hariIni.tahun, bulan: 1, hari: 1 };
    const n = mode === 'Mendatang' ? 366 : nomorHari({ tahun: hariIni.tahun + 2, bulan: 1, hari: 1 }) - nomorHari(awal);
    return hariRahinan(awal, n).flatMap((h) => h.rahinan.filter((r) => r.jenis === 'bulan').map((r) => ({ h, r })));
  }, [mode, hariIni]);
  const n0 = nomorHari(hariIni);
  const berikut = daftar.find((x) => nomorHari(x.h.tanggal) >= n0);

  return (
    <LayarFitur judul="Purnama dan Tilem" sub="Daftar per sasih">
      <Segmen pilihan={['Mendatang', 'Semua'] as const} nilai={mode} ubah={setMode} />
      <Catatan>Tabel resmi tersedia sampai Desember 2027 (2027 dari kalenderbali.com, menunggu cek pakar). Setelah itu dihitung dengan rumus dan diberi label perkiraan.</Catatan>
      <KelompokBulan
        grup={kelompokkanPerBulan(daftar, (x) => x.h.tanggal)}
        render={(x, akhir) => {
          const tilem = x.r.nama.startsWith('Tilem');
          const sisa = nomorHari(x.h.tanggal) - n0;
          const isBerikut = x === berikut;
          return (
            <BarisTanggal
              key={`${nomorHari(x.h.tanggal)}${x.r.nama}`}
              tanggal={x.h.tanggal}
              bawahAngka={hariPendek(x.h.tanggal)}
              judul={x.r.nama + (x.h.sasih.nampih ? ' (nampih)' : '')}
              sub={isBerikut ? `Berikutnya · ${kapan(sisa)}` : x.r.perkiraan ? 'perkiraan' : undefined}
              lencana={tilem ? { teks: 'Tilem', warna: t.w.merah, isi: true } : { teks: 'Purnama', warna: t.w.fg }}
              sorot={isBerikut}
              akhir={akhir}
            />
          );
        }}
      />
    </LayarFitur>
  );
}
