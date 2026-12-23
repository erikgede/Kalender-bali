import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { BarisTanggal, hariPendek } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { KelompokBulan, kelompokkanPerBulan } from '@/komponen/KelompokBulan';
import { BarisChip, Chip, Segmen } from '@/komponen/ui';
import { hariRahinan, nomorHari, type HariBali, type Rahinan } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

const SARING = ['Semua', 'Hari raya', 'Purnama & Tilem', 'Kajeng Kliwon', 'Tumpek', 'Lainnya'] as const;
type Saring = (typeof SARING)[number];

function cocok(r: Rahinan, s: Saring) {
  if (s === 'Semua') return true;
  if (s === 'Hari raya') return r.jenis === 'hari-raya' || r.jenis === 'rangkaian';
  if (s === 'Purnama & Tilem') return r.jenis === 'bulan';
  if (s === 'Kajeng Kliwon') return r.jenis === 'kajeng-kliwon';
  if (s === 'Tumpek') return r.jenis === 'tumpek';
  return ['buda-cemeng', 'buda-kliwon', 'anggara-kasih', 'pujawali', 'upacara'].includes(r.jenis);
}

export default function RahinanSetahun() {
  const { hariIni, setLembar } = useKalender();
  const t = useTema();
  const eja = useEja();
  const y = hariIni.tahun;
  const PILIH = ['Mendatang', String(y), String(y + 1)] as const;
  const [rentang, setRentang] = useState<string>('Mendatang');
  const [saring, setSaring] = useState<Saring>('Semua');

  const daftar = useMemo(() => {
    const awal = rentang === 'Mendatang' ? hariIni : { tahun: +rentang, bulan: 1, hari: 1 };
    const n = rentang === 'Mendatang' ? 366 : nomorHari({ tahun: +rentang + 1, bulan: 1, hari: 1 }) - nomorHari(awal);
    return hariRahinan(awal, n)
      .map((h) => ({ h, r: h.rahinan.filter((r) => cocok(r, saring)) }))
      .filter((x) => x.r.length);
  }, [rentang, saring, hariIni]);

  const grup = kelompokkanPerBulan(daftar, (x) => x.h.tanggal);

  return (
    <LayarFitur judul="Rahinan setahun" sub="Semua rahinan, bisa disaring per jenis">
      <Segmen pilihan={PILIH} nilai={rentang as (typeof PILIH)[number]} ubah={setRentang} />
      <Text style={{ height: 10 }} />
      <BarisChip>
        {SARING.map((s) => (
          <Chip key={s} teks={eja(s)} aktif={saring === s} onPress={() => setSaring(s)} />
        ))}
      </BarisChip>
      <KelompokBulan
        grup={grup}
        render={(x: { h: HariBali; r: Rahinan[] }, akhir) => (
          <BarisTanggal
            key={nomorHari(x.h.tanggal)}
            tanggal={x.h.tanggal}
            bawahAngka={hariPendek(x.h.tanggal)}
            judul={eja(x.r.map((r) => r.nama).join(' · '))}
            kanan=""
            onPress={() => setLembar({ nama: x.r[0].nama, tanggal: x.h.tanggal, semua: x.r.map((r) => r.nama) })}
            akhir={akhir}
          />
        )}
      />
      {!daftar.length && <Text style={{ color: t.w.abu, marginTop: 16 }}>{tr('Tidak ada rahinan untuk saringan ini.')}</Text>}
    </LayarFitur>
  );
}
