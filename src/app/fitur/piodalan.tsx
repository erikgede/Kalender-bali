import { useEffect, useState } from 'react';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, BarisChip, Catatan, Chip, IsianTeks, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import { PANCAWARA, SAPTAWARA, WUKU, indeksDari, tanggalBerikutnya } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { usePremium } from '@/state/premium';
import { kunciPura } from '@/monetisasi/kuota';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { LAMA_SELESAI, TandaSelesai } from '@/komponen/TandaSelesai';

export default function Piodalan() {
  const { hariIni, bukaFitur, kembali } = useKalender();
  const { daftar, tambah } = useMilik();
  const t = useTema();
  const eja = useEja();
  const [nama, setNama] = useState('');
  const [sapta, setSapta] = useState(6);
  const [wuku, setWuku] = useState(0);
  const [tersimpan, setTersimpan] = useState(false);
  const { pakai } = usePremium();
  // Sesudah disimpan: tanda selesai sebentar, lalu kembali ke layar asal (panel + atau daftar Otonan dan odalan saya).
  useEffect(() => {
    if (!tersimpan) return;
    const w = setTimeout(kembali, LAMA_SELESAI);
    return () => clearTimeout(w);
  }, [tersimpan, kembali]);
  const [cari, setCari] = useState('');
  // Saring wuku dengan ketikan (tanpa beda huruf besar/kecil, spasi, atau ejaan e/é).
  const rapikan = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.]/g, '');
  const q = rapikan(cari);
  const cocok = WUKU.map((x, i) => ({ x, i })).filter(({ x, i }) => !q || rapikan(x).includes(q) || String(i + 1) === q);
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
      <TextInput
        value={cari}
        onChangeText={(v) => {
          setCari(v);
          // Tinggal satu wuku yang cocok: langsung dipilih.
          const r = rapikan(v);
          const sisa = WUKU.map((x, i) => ({ x, i })).filter(({ x, i }) => r && (rapikan(x).includes(r) || String(i + 1) === r));
          if (sisa.length === 1) ubah(setWuku)(sisa[0].i);
        }}
        placeholder={tr('Ketik nama wuku, mis. Dungulan')}
        placeholderTextColor={t.w.abuGelap}
        accessibilityLabel={tr('Cari wuku')}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        style={{
          backgroundColor: t.w.kartu,
          color: t.w.fg,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 9,
          marginBottom: 8,
          // Min 16px supaya Safari iOS tidak memperbesar layar.
          fontSize: Math.max(16, t.fs(15)),
        }}
      />
      {cocok.length ? (
        <BarisChip gulir={!cari.trim()}>
          {cocok.map(({ x, i }) => (
            <Chip key={x} teks={`${i + 1}. ${x}`} aktif={wuku === i} onPress={() => ubah(setWuku)(i)} />
          ))}
        </BarisChip>
      ) : (
        <Text style={{ color: t.w.abu, fontSize: t.fs(13) }}>{tr('Wuku tidak ditemukan')}</Text>
      )}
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
          onPress={async () => {
            if (tersimpan) return;
            Keyboard.dismiss();
            const n = nama.trim() || 'Pura';
            // 1 pura = 1 slot keluarga (penuh: tawaran iklan berhadiah).
            if (!(await pakai(kunciPura(indeks, n), 'pura'))) return;
            tambah({ jenis: 'odalan', nama: n, indeks });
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
      <TandaSelesai tampil={tersimpan} teks="Odalan tersimpan" />
    </LayarFitur>
  );
}
