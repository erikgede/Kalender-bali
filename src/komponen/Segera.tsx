import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { warna } from '@/tema';

/** Layar sementara untuk fitur yang dibangun di PR berikutnya. */
export function Segera({ judul, isi }: { judul: string; isi: string[] }) {
  const atas = useSafeAreaInsets().top;
  return (
    <View style={[gaya.akar, { paddingTop: atas + 16 }]}>
      <Text style={gaya.judul} accessibilityRole="header">
        {judul}
      </Text>
      <Text style={gaya.sub}>Sedang dibangun. Yang akan ada di sini:</Text>
      {isi.map((x) => (
        <Text key={x} style={gaya.item}>
          • {x}
        </Text>
      ))}
    </View>
  );
}

const gaya = StyleSheet.create({
  akar: { flex: 1, backgroundColor: warna.bg, paddingHorizontal: 20, gap: 8 },
  judul: { color: warna.fg, fontSize: 28, fontWeight: '700', marginBottom: 4 },
  sub: { color: warna.abu, fontSize: 14, marginBottom: 6 },
  item: { color: warna.fg2, fontSize: 15 },
});
