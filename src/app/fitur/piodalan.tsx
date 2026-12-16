import { useEffect, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, IsianTeks, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import { Muncul } from '@/komponen/Muncul';
import { PemilihWewaran, pilihanDariQuery } from '@/komponen/PemilihWewaran';
import { PANCAWARA, SAPTAWARA, WUKU, indeksCocok, tanggalBerikutnya, type PilihanWewaran } from '@/mesin';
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
  // Dari panel Cari: ?s=&p=&w= sudah terisi. Bawaan Saniscara wuku Sinta (pancawara ikut otomatis).
  const q = useLocalSearchParams<{ s?: string; p?: string; w?: string }>();
  const [pilihan, setPilihan] = useState<PilihanWewaran>(() => pilihanDariQuery(q) ?? { sapta: 6, panca: null, wuku: 0 });
  const [tersimpan, setTersimpan] = useState(false);
  const { pakai } = usePremium();
  // Sesudah disimpan: tanda selesai sebentar, lalu kembali ke layar asal (panel + atau daftar Otonan dan odalan saya).
  useEffect(() => {
    if (!tersimpan) return;
    const w = setTimeout(kembali, LAMA_SELESAI);
    return () => clearTimeout(w);
  }, [tersimpan, kembali]);
  const calon = indeksCocok(pilihan);
  const indeks = calon.length === 1 ? calon[0] : null;
  const label =
    indeks === null ? '' : eja(`${SAPTAWARA[indeks % 7]} ${PANCAWARA[(indeks + 1) % 5]}, wuku ${WUKU[Math.floor(indeks / 7)]}`);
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
      <PemilihWewaran judul="Wewaran piodalan" nilai={pilihan} ubah={ubah(setPilihan)} />
      {indeks === null ? (
        <Text style={{ color: t.w.abu, fontSize: t.fs(14), textAlign: 'center', marginVertical: 18 }}>
          {tr('Pilih Saptawara dan Wuku piodalan.')}
        </Text>
      ) : (
        <Muncul key={indeks}>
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
        </Muncul>
      )}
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
