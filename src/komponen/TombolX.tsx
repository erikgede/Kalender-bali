import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

/**
 * Tanda ✕ abu-abu seragam untuk semua panel/menu/kartu yang bisa ditutup (mode gelap & terang):
 * lingkaran abu-abu muda dengan silang abu-abu. Dipakai di Cari, Pengaturan, panel +, menu ☰,
 * lembar penjelasan, 12 bulan, roller tahun.
 */
export function IkonX({ ukuran = 30 }: { ukuran?: number }) {
  const { w } = useTema();
  const s = Math.round(ukuran * 0.42);
  return (
    <View
      style={{
        width: ukuran,
        height: ukuran,
        borderRadius: ukuran / 2,
        backgroundColor: w.garis2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={s} height={s} viewBox="0 0 24 24">
        <Path d="M5 5l14 14M19 5L5 19" stroke={w.abu} strokeWidth={(2 * 24) / s} fill="none" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

export function TombolX({
  onPress,
  label = 'Tutup',
  ukuran = 30,
  style,
}: {
  onPress: () => void;
  label?: string;
  ukuran?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={tr(label)}
      style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}
    >
      <IkonX ukuran={ukuran} />
    </Pressable>
  );
}
