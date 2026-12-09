import { useState } from 'react';
import { Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Segmen } from '@/komponen/ui';
import isi from '@/privasi/isi.json';
import { useTema } from '@/tema';
import { bahasaAktif } from '@/bahasa';

type Bahasa = 'id' | 'en';

/** Kebijakan Privasi (Indonesia / English). Teks yang sama dipakai halaman web docs/privasi.html. */
export default function Privasi() {
  const t = useTema();
  const [b, setB] = useState<Bahasa>(bahasaAktif());
  return (
    <LayarFitur judul={isi.judul[b]} sub={isi.berlaku[b]}>
      <View style={{ marginTop: 6, marginBottom: 4 }}>
        <Segmen
          pilihan={['Indonesia', 'English'] as const}
          nilai={b === 'id' ? 'Indonesia' : 'English'}
          ubah={(x) => setB(x === 'Indonesia' ? 'id' : 'en')}
        />
      </View>
      <Text style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(22), marginTop: 12 }}>{isi.pembuka[b]}</Text>
      {isi.bagian.map((x) => (
        <View key={x.id[0]} style={{ marginTop: 18 }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(16), fontWeight: '700' }} accessibilityRole="header">
            {x[b][0]}
          </Text>
          <Text style={{ color: t.w.fg2, fontSize: t.fs(14.5), lineHeight: t.fs(21.5), marginTop: 4 }}>{x[b][1]}</Text>
        </View>
      ))}
    </LayarFitur>
  );
}
