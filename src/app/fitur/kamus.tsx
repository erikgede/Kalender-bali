import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { kapan } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { hariRahinan, nomorHari } from '@/mesin';
import { cocokKamus, daftarKamus } from '@/penjelasan/isi';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

/** Kamus rahinan A–Z: ketuk untuk membuka penjelasan singkat (lembar yang sama dengan kartu rahinan). */
export default function KamusRahinan() {
  const { hariIni, setLembar } = useKalender();
  const eja = useEja();
  const { w, fs } = useTema();
  const grup = useMemo(() => {
    const hari = hariRahinan(hariIni, 430);
    const n0 = nomorHari(hariIni);
    const out: { huruf: string; isi: { kunci: string; nama: string; jenis: string; sisa?: number }[] }[] = [];
    for (const { kunci, p } of daftarKamus()) {
      const h = hari.find((x) => x.rahinan.some((r) => cocokKamus(kunci, r.nama)));
      const huruf = p.nama[0].toUpperCase();
      const akhir = out[out.length - 1];
      const it = { kunci, nama: p.nama, jenis: p.jenis, sisa: h ? nomorHari(h.tanggal) - n0 : undefined };
      if (akhir && akhir.huruf === huruf) akhir.isi.push(it);
      else out.push({ huruf, isi: [it] });
    }
    return out;
  }, [hariIni]);

  return (
    <LayarFitur judul="Kamus rahinan" sub="Arti singkat rahinan, urut A–Z">
      {grup.map((g) => (
        <View key={g.huruf}>
          <JudulBagian>{g.huruf}</JudulBagian>
          <Kelompok>
            {g.isi.map((x, i) => (
              <Baris
                key={x.kunci}
                judul={eja(x.nama)}
                sub={x.jenis}
                akhir={i === g.isi.length - 1}
                chevron
                aksesLabel={`${eja(x.nama)}, ${tr(x.jenis)}${x.sisa !== undefined ? `, ${kapan(x.sisa)}` : ''}`}
                kanan={x.sisa !== undefined ? <Text style={{ color: w.aksenTeks, fontSize: fs(12.5) }}>{kapan(x.sisa)}</Text> : undefined}
                onPress={() => setLembar({ nama: x.nama, kunci: x.kunci })}
              />
            ))}
          </Kelompok>
        </View>
      ))}
    </LayarFitur>
  );
}
