import { useEffect, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { OtonanDariWewaran, PilihDasarOtonan, pilihanDariQuery } from '@/komponen/PemilihWewaran';
import { Baris, IsianTanggal, IsianTeks, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import { dariKunci, hitungHari, keKunci, tanggalBerikutnya, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { KartuLihat, useSlotOrang } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { LAMA_SELESAI, TandaSelesai } from '@/komponen/TandaSelesai';

export default function Otonan() {
  const { hariIni, bukaFitur, kembali } = useKalender();
  const { daftar, tambah } = useMilik();
  const t = useTema();
  const eja = useEja();
  // Dari panel Cari: ?lahir=YYYY-MM-DD (tanggal lahir) atau ?s=&p=&w= (wewaran) sudah terisi.
  const q = useLocalSearchParams<{ lahir?: string; s?: string; p?: string; w?: string }>();
  const [awalWewaran] = useState(() => pilihanDariQuery(q));
  const [nama, setNama] = useState('');
  const [lahir, setLahir] = useState<Tanggal | null>(() => (q.lahir ? dariKunci(q.lahir) : null));
  const [tersimpan, setTersimpan] = useState(false);
  const { terbuka, lihat } = useSlotOrang(lahir ? keKunci(lahir) : null);
  // Banyak orang tua tidak tahu tanggal lahirnya, tapi ingat wewarannya.
  const [dariWewaran, setDariWewaran] = useState(!!awalWewaran);
  // Sesudah disimpan: tanda selesai sebentar, lalu kembali ke layar asal (panel + atau daftar Otonan dan odalan saya).
  useEffect(() => {
    if (!tersimpan) return;
    const w = setTimeout(kembali, LAMA_SELESAI);
    return () => clearTimeout(w);
  }, [tersimpan, kembali]);
  const h = lahir ? hitungHari(lahir) : null;
  const wewaran = h ? eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`) : '';
  return (
    <LayarFitur judul="Otonan" sub="Berulang tiap 210 hari dari hari lahir">
      <JudulBagian>Saya tahu</JudulBagian>
      <PilihDasarOtonan wewaran={dariWewaran} ubah={setDariWewaran} />
      {dariWewaran ? (
        <OtonanDariWewaran selesai={kembali} awal={awalWewaran ?? undefined} />
      ) : (
        <>
          <JudulBagian>Data</JudulBagian>
          <Kelompok>
            <IsianTeks
              label="Nama"
              nilai={nama}
              ubah={(s) => {
                setNama(s);
                setTersimpan(false);
              }}
              contoh="mis. Putu"
            />
            <IsianTanggal
              label="Tanggal lahir"
              nilai={lahir}
              ubah={(x) => {
                setLahir(x);
                setTersimpan(false);
              }}
              akhir
            />
          </Kelompok>
          {h && !terbuka ? (
            <KartuLihat lihat={lihat} />
          ) : h ? (
            <View
              style={{
                borderWidth: 1,
                borderColor: t.w.amber,
                borderRadius: 14,
                padding: 12,
                marginTop: 14,
                gap: 8,
              }}
            >
              <Text style={{ color: t.w.abu, fontSize: t.fs(12.5) }}>{tr('Otonan')}</Text>
              <Text style={{ color: t.w.fg, fontSize: t.fs(18), fontWeight: '700' }}>{wewaran}</Text>
              <Kelompok>
                {tanggalBerikutnya(hariIni, h.pawukon.indeks, 3).map((tg, i) => (
                  <BarisTanggal key={i} tanggal={tg} judul={nama ? `Otonan ${nama}` : 'Otonan'} akhir={i === 2} />
                ))}
              </Kelompok>
              <Tombol
                utama
                teks={tersimpan ? 'Tersimpan ✓' : 'Simpan ke Otonan saya'}
                onPress={() => {
                  if (tersimpan) return;
                  Keyboard.dismiss();
                  tambah({
                    jenis: 'otonan',
                    nama: nama.trim() || 'tanpa nama',
                    indeks: h.pawukon.indeks,
                    lahir: keKunci(lahir!),
                  });
                  setTersimpan(true);
                }}
              />
            </View>
          ) : (
            <Text
              style={{
                color: t.w.abu,
                fontSize: t.fs(14),
                textAlign: 'center',
                marginVertical: 18,
              }}
            >
              {tr('Isi tanggal lahir untuk melihat otonan.')}
            </Text>
          )}
        </>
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
      <TandaSelesai tampil={tersimpan} teks="Otonan tersimpan" />
    </LayarFitur>
  );
}
