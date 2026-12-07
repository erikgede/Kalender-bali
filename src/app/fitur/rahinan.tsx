import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { BarisTanggal, hariPendek } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { KelompokBulan, kelompokkanPerBulan } from '@/komponen/KelompokBulan';
import { BarisChip, Catatan, Chip, Segmen } from '@/komponen/ui';
import { hariRahinan, nomorHari, type HariBali, type Rahinan } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';

const SARING = ['Semua', 'Hari raya', 'Purnama & Tilem', 'Kajeng Kliwon', 'Tumpek', 'Lainnya'] as const;
type Saring = (typeof SARING)[number];

function cocok(r: Rahinan, s: Saring) {
  if (s === 'Semua') return true;
  if (s === 'Hari raya') return r.jenis === 'hari-raya';
  if (s === 'Purnama & Tilem') return r.jenis === 'bulan';
  if (s === 'Kajeng Kliwon') return r.jenis === 'kajeng-kliwon';
  if (s === 'Tumpek') return r.jenis === 'tumpek';
  return r.jenis === 'buda-cemeng' || r.jenis === 'anggara-kasih';
}

export default function RahinanSetahun() {
  const { hariIni } = useKalender();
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
  const perkiraan = daftar.some((x) => x.r.some((r) => r.perkiraan));

  return (
    <LayarFitur judul="Rahinan setahun" sub="Semua rahinan, bisa disaring per jenis">
      <Segmen pilihan={PILIH} nilai={rentang as (typeof PILIH)[number]} ubah={setRentang} />
      <Text style={{ height: 10 }} />
      <BarisChip>
        {SARING.map((s) => (
          <Chip key={s} teks={eja(s)} aktif={saring === s} onPress={() => setSaring(s)} />
        ))}
      </BarisChip>
      <Catatan>
        Purnama dan Tilem 2026–2027 dari kalenderbali.com, menunggu cek pakar. 2027 ada nampih Desta (dua kali Desta).
        {perkiraan ? ' Tanggal berlabel "perkiraan" dihitung dengan rumus dan belum dicek tabel resmi.' : ''}
      </Catatan>
      <KelompokBulan
        grup={grup}
        render={(x: { h: HariBali; r: Rahinan[] }, akhir) => (
          <BarisTanggal
            key={nomorHari(x.h.tanggal)}
            tanggal={x.h.tanggal}
            bawahAngka={hariPendek(x.h.tanggal)}
            judul={eja(x.r.map((r) => r.nama).join(' · '))}
            sub={x.r.some((r) => r.perkiraan) ? 'perkiraan' : undefined}
            kanan=""
            akhir={akhir}
          />
        )}
      />
      {!daftar.length && <Text style={{ color: t.w.abu, marginTop: 16 }}>Tidak ada rahinan untuk saringan ini.</Text>}
    </LayarFitur>
  );
}
