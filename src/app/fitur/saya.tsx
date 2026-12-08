import { Pressable, Text, View } from 'react-native';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { hitungHari, tanggalBerikutnya } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

export default function MilikSaya() {
  const { daftar, hapus } = useMilik();
  const { hariIni, bukaFitur } = useKalender();
  const t = useTema();
  const eja = useEja();
  return (
    <LayarFitur judul="Otonan dan odalan saya" sub="Yang disimpan lewat tombol +">
      {daftar.length === 0 ? (
        <Text style={{ color: t.w.abu, fontSize: t.fs(14), textAlign: 'center', marginVertical: 18 }}>
          {tr('Belum ada data. Tambahkan otonan atau piodalan di bawah ini.')}
        </Text>
      ) : (
        daftar.map((x) => {
          const tgl = tanggalBerikutnya(hariIni, x.indeks, 3);
          const h = hitungHari(tgl[0]);
          return (
            <View key={x.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <JudulBagian>{`${x.jenis === 'otonan' ? 'Otonan' : 'Piodalan'} ${x.nama}`}</JudulBagian>
                <Pressable
                  onPress={() => hapus(x.id)}
                  hitSlop={8}
                  style={{ marginTop: 12 }}
                  accessibilityRole="button"
                  accessibilityLabel={`${tr('Hapus')} ${x.nama}`}
                >
                  <Text style={{ color: t.w.tilem, fontSize: t.fs(13) }}>{tr('Hapus')}</Text>
                </Pressable>
              </View>
              <Kelompok>
                {tgl.map((tg, i) => (
                  <BarisTanggal
                    key={i}
                    tanggal={tg}
                    judul={eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`)}
                    sub={x.lahir ? `Lahir ${x.lahir.split('-').reverse().join('/')}` : undefined}
                    akhir={i === 2}
                  />
                ))}
              </Kelompok>
            </View>
          );
        })
      )}
      <JudulBagian>Tambah</JudulBagian>
      <Kelompok>
        <Baris judul="Tambah otonan" sub="Dari tanggal lahir" chevron onPress={() => bukaFitur('/fitur/otonan', null)} />
        <Baris
          judul="Tambah piodalan pura"
          sub="Ikut wuku, tiap 210 hari"
          chevron
          akhir
          onPress={() => bukaFitur('/fitur/piodalan', null)}
        />
      </Kelompok>
    </LayarFitur>
  );
}
