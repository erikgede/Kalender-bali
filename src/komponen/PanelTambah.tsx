import type { Href } from 'expo-router';
import { useKalender } from '@/state/kalender';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonGaris, PATH } from './Ikon';
import { Lembar } from './ui';
import { tr } from '@/bahasa';
import { SANDYA_TAMPIL } from '@/toko';

const ITEM: { judul: string; sub: string; ikon: string; warna: 'fg' | 'merah' | 'kuning'; ke: Href }[] = [
  {
    judul: 'Pengingat',
    sub: 'Rahinan, otonan, dan libur nasional',
    ikon: PATH.lonceng,
    warna: 'fg',
    ke: '/fitur/pengingat',
  },
  {
    judul: 'Puja Tri Sandya',
    sub: 'Alarm pagi, siang, dan sore',
    ikon: PATH.matahari,
    warna: 'kuning',
    ke: '/fitur/tri-sandya',
  },
  { judul: 'Otonan', sub: 'Dari tanggal lahir atau wewaran, tiap 210 hari', ikon: PATH.kue, warna: 'merah', ke: '/fitur/otonan' },
  { judul: 'Piodalan pura', sub: 'Ikut wuku (tiap 210 hari)', ikon: PATH.pura, warna: 'kuning', ke: '/fitur/piodalan' },
];

const DAFTAR = ITEM.filter((it) => SANDYA_TAMPIL || it.ke !== '/fitur/tri-sandya');

/** Lembar tombol +: pengingat, otonan, piodalan. */
export function PanelTambah({ tutup }: { tutup: () => void }) {
  const { bukaFitur } = useKalender();
  const t = useTema();
  const gaya = useGaya(buatGaya);
  const warna = { fg: t.w.fg, merah: t.w.merah, kuning: t.w.kuning };
  return (
    <Lembar judul="Tambah" tutup={tutup} mengambang ringkas>
      <View style={{ paddingBottom: 6 }}>
        {DAFTAR.map((it, i) => (
          <Pressable
            key={it.judul}
            onPress={() => bukaFitur(it.ke, 'tambah')}
            accessibilityRole="button"
            style={({ pressed }) => [gaya.item, i < DAFTAR.length - 1 && gaya.garis, pressed && { opacity: 0.6 }]}
          >
            <View style={gaya.kotakIkon}>
              <IkonGaris d={it.ikon} warna={warna[it.warna]} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={gaya.judul}>{tr(it.judul)}</Text>
              <Text style={gaya.sub}>{tr(it.sub)}</Text>
            </View>
            <Text style={gaya.chevron}>›</Text>
          </Pressable>
        ))}
      </View>
    </Lembar>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
    garis: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis3 },
    kotakIkon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: w.garis2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    judul: { color: w.fg, fontSize: t.fs(16), fontWeight: '600' },
    sub: { color: w.abu, fontSize: t.fs(12.5) },
    chevron: { color: w.abuGelap, fontSize: 22 },
  });
};
