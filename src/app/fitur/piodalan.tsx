import { useState } from 'react';
import { Text, View } from 'react-native';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, BarisChip, Catatan, Chip, IsianTeks, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import { PANCAWARA, SAPTAWARA, WUKU, indeksDari, tanggalBerikutnya } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

export default function Piodalan() {
  const { hariIni, bukaFitur } = useKalender();
  const { daftar, tambah } = useMilik();
  const t = useTema();
  const eja = useEja();
  const [nama, setNama] = useState('');
  const [sapta, setSapta] = useState(6);
  const [wuku, setWuku] = useState(0);
  const [tersimpan, setTersimpan] = useState(false);
  const indeks = indeksDari(sapta, wuku);
  const label = eja(`${SAPTAWARA[sapta]} ${PANCAWARA[(indeks + 1) % 5]}, wuku ${WUKU[wuku]}`);
  const ubah =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      setTersimpan(false);
    };
  return (
    <LayarFitur judul="Piodalan pura" sub="Ikut wuku, berulang tiap 210 hari">
      <Catatan>Pancawara ikut otomatis dari saptawara dan wuku. Piodalan yang ikut sasih (mis. Purnama Kadasa) menyusul.</Catatan>
      <JudulBagian>Data pura</JudulBagian>
      <Kelompok>
        <IsianTeks label="Nama pura" nilai={nama} ubah={ubah(setNama)} contoh="mis. Pura Desa" akhir />
      </Kelompok>
      <JudulBagian>Saptawara</JudulBagian>
      <BarisChip gulir>
        {SAPTAWARA.map((x, i) => (
          <Chip key={x} teks={x} aktif={sapta === i} onPress={() => ubah(setSapta)(i)} />
        ))}
      </BarisChip>
      <JudulBagian>Wuku</JudulBagian>
      <BarisChip gulir>
        {WUKU.map((x, i) => (
          <Chip key={x} teks={`${i + 1}. ${x}`} aktif={wuku === i} onPress={() => ubah(setWuku)(i)} />
        ))}
      </BarisChip>
      <View style={{ borderWidth: 1, borderColor: t.w.amber, borderRadius: 14, padding: 12, marginTop: 14, gap: 8 }}>
        <Text style={{ color: t.w.abu, fontSize: t.fs(12.5) }}>{tr('Piodalan')}</Text>
        <Text style={{ color: t.w.fg, fontSize: t.fs(18), fontWeight: '700' }}>{label}</Text>
        <Kelompok>
          {tanggalBerikutnya(hariIni, indeks, 3).map((tg, i) => (
            <BarisTanggal key={i} tanggal={tg} judul={nama ? `Piodalan ${nama}` : 'Piodalan'} akhir={i === 2} />
          ))}
        </Kelompok>
        <Tombol
          utama
          teks={tersimpan ? 'Tersimpan ✓' : 'Simpan ke Odalan saya'}
          nonaktif={tersimpan}
          onPress={() => {
            tambah({ jenis: 'odalan', nama: nama.trim() || 'Pura', indeks });
            setTersimpan(true);
          }}
        />
      </View>
      <View style={{ height: 14 }} />
      <Kelompok>
        <Baris
          judul="Lihat Otonan dan odalan saya"
          sub={tr('{n} tersimpan', { n: daftar.length })}
          chevron
          akhir
          onPress={() => bukaFitur('/fitur/saya', null)}
        />
      </Kelompok>
    </LayarFitur>
  );
}
