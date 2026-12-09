import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Lebar logo = lebar logo di splash bawaan (app.json imageWidth 140 x 420/600), supaya tidak meloncat. */
const LEBAR_LOGO = 98;
/** Layar memuat tampil minimal selama ini, supaya ruang "powered by" sempat terlihat. */
export const MIN_TAMPIL_MS = 1200;

/**
 * Layar memuat: logo di tengah (posisi sama dengan splash bawaan) dan ruang "powered by" berukuran tetap
 * di bawah. Ruang itu masih kosong sampai ada mitra/sponsor; ukurannya tetap supaya tata letak tidak berubah.
 * Selalu hitam karena tema pengguna belum terbaca saat app baru dibuka.
 */
export function LayarMuat({ selesai, gerak, onMuncul, onHilang }: {
  /** true = app siap; layar memudar lalu memanggil onHilang. */
  selesai: boolean;
  gerak: boolean;
  /** Dipanggil saat layar ini sudah tergambar (untuk menyembunyikan splash bawaan). */
  onMuncul?: () => void;
  onHilang: () => void;
}) {
  const inset = useSafeAreaInsets();
  const opasitas = useRef(new Animated.Value(1)).current;
  const [minimal, setMinimal] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMinimal(true), MIN_TAMPIL_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!selesai || !minimal) return;
    if (!gerak) {
      onHilang();
      return;
    }
    Animated.timing(opasitas, { toValue: 0, duration: 280, useNativeDriver: true }).start(() => onHilang());
  }, [selesai, minimal, gerak, opasitas, onHilang]);

  return (
    <Animated.View
      onLayout={onMuncul}
      pointerEvents={selesai ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, gaya.latar, { opacity: opasitas }]}
    >
      <Image
        source={require('@/assets/logo.png')}
        accessibilityLabel="Kalender Bali by Bli Bali"
        style={{ width: LEBAR_LOGO, height: LEBAR_LOGO / (446.2 / 406) }}
      />
      <View style={[gaya.bawah, { bottom: inset.bottom + 40 }]}>
        <Text style={gaya.label}>POWERED BY</Text>
        <View accessibilityLabel="Ruang powered by" style={gaya.kotak} />
      </View>
    </Animated.View>
  );
}

const gaya = StyleSheet.create({
  latar: { backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  bawah: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  label: { color: '#8E8E93', fontSize: 11, letterSpacing: 1.5, marginBottom: 8 },
  // Ukuran tetap, sama gaya dengan ruang sponsor (garis putus-putus).
  kotak: { width: 200, height: 64, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#3A3A3C' },
});
