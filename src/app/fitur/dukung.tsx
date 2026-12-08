import { Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Catatan } from '@/komponen/ui';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

export default function Dukung() {
  const t = useTema();
  return (
    <LayarFitur judul="Dukung Bli Bali" sub="Sukarela, semua fitur tetap gratis">
      <View style={{ backgroundColor: t.w.kartu, borderRadius: 14, padding: 16, marginTop: 12 }}>
        <Text style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(23) }}>
          {tr(
            'Kalender Bali ini gratis untuk semua, didukung sponsor lokal. Kalau aplikasi ini bermanfaat untuk Anda dan keluarga, Anda bisa ikut mendukung pengembangannya. Setiap dukungan membantu kami menjaga data tetap akurat dan menambah fitur baru. Suksma!',
          )}
        </Text>
      </View>
      <Catatan>Cara mendukung (rekening) akan diumumkan saat peluncuran.</Catatan>
    </LayarFitur>
  );
}
