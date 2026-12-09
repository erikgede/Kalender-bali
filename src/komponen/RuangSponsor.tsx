import { StyleSheet, Text, View } from 'react-native';
import { useTema } from '@/tema';

/**
 * Ruang sponsor berukuran tetap. Kosong (hanya tulisan "Sponsor") sampai ada sponsor lokal;
 * ukurannya tetap sama saat memuat/kosong supaya tata letak tidak meloncat.
 */
export function RuangSponsor({ radius = 18 }: { radius?: number }) {
  const t = useTema();
  return (
    <View
      accessibilityLabel="Ruang sponsor"
      style={{
        height: 72,
        borderRadius: radius,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: t.w.garis3,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={[gaya.teks, { color: t.w.abu, fontSize: t.fs(12) }]}>SPONSOR</Text>
    </View>
  );
}

const gaya = StyleSheet.create({ teks: { letterSpacing: 1 } });
