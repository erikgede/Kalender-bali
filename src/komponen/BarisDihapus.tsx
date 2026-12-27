import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { tr } from '@/bahasa';
import { useTema } from '@/tema';
import { IkonGaris } from './Ikon';

const TINGGI = 50;
const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);
const BADAN = 'M6.5 9.5l.9 10.5h9.2l.9-10.5M10.3 13v3.8M13.7 13v3.8';
const TUTUP = 'M4.5 7h15M9.5 7V4.5h5V7';

/**
 * Pengganti baris otonan/piodalan yang baru dihapus (pemilik 28 Des: hapus harus terasa hidup).
 * Datanya sudah terhapus saat komponen ini dipasang; geraknya hanya hiasan, jadi menutup layar di tengah gerak aman.
 * Urutan: nama meluncur ke kiri & memudar, kartu menciut, tempat sampah muncul memantul dan tutupnya menutup,
 * lalu "... dihapus" dan Urungkan. Sakelar Animasi mati / Kurangi gerak: tampil diam.
 */
export function BarisDihapus({
  nama,
  tinggiAwal,
  akhir,
  urungkan,
}: {
  nama: string;
  /** Tinggi baris sebelum dihapus (bisa sedang terbuka), titik awal menciut. */
  tinggiAwal: number;
  akhir: boolean;
  urungkan: () => void;
}) {
  const t = useTema();
  const awal = t.gerak ? 0 : 1;
  const v = useRef({
    pergi: new Animated.Value(awal),
    ciut: new Animated.Value(awal),
    ikon: new Animated.Value(awal),
    tutup: new Animated.Value(awal),
    teks: new Animated.Value(awal),
  }).current;
  // Setelah menciut, tinggi dilepas supaya dua baris teks (huruf A++) tetap muat.
  const [bergerak, setBergerak] = useState(t.gerak);
  useEffect(() => {
    if (!t.gerak) {
      Object.values(v).forEach((x) => x.setValue(1));
      setBergerak(false);
      return;
    }
    const a = (x: Animated.Value, delay: number, duration: number, easing = keluar) =>
      Animated.timing(x, { toValue: 1, delay, duration, easing, useNativeDriver: true });
    const anim = Animated.parallel([
      a(v.pergi, 0, 220, Easing.in(Easing.quad)),
      Animated.timing(v.ciut, { toValue: 1, delay: 120, duration: 260, easing: keluar, useNativeDriver: false }),
      Animated.sequence([
        Animated.delay(220),
        Animated.spring(v.ikon, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
      ]),
      a(v.tutup, 420, 200, Easing.in(Easing.quad)),
      a(v.teks, 260, 240),
    ]);
    anim.start(({ finished }) => finished && setBergerak(false));
    return () => anim.stop();
  }, [t.gerak, v]);

  const tinggi = bergerak
    ? { height: v.ciut.interpolate({ inputRange: [0, 1], outputRange: [Math.max(TINGGI, tinggiAwal), TINGGI] }), overflow: 'hidden' as const }
    : null;
  return (
    <Animated.View
      style={[!akhir && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.w.garis3 }, tinggi]}
      accessibilityLiveRegion="polite"
    >
      {bergerak && (
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            gaya.hantu,
            {
              opacity: v.pergi.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
              transform: [{ translateX: v.pergi.interpolate({ inputRange: [0, 1], outputRange: [0, -120] }) }],
            },
          ]}
        >
          <Text style={{ color: t.w.fg, fontSize: t.fs(16), fontWeight: '600' }} numberOfLines={1}>
            {nama}
          </Text>
        </Animated.View>
      )}
      <View style={gaya.baris}>
        <Animated.View style={{ width: 22, height: 22, opacity: v.teks, transform: [{ scale: v.ikon }] }}>
          <IkonGaris d={BADAN} warna={t.w.abu} ukuran={22} />
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  { translateY: v.tutup.interpolate({ inputRange: [0, 1], outputRange: [-4, 0] }) },
                  { rotate: v.tutup.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '0deg'] }) },
                ],
              },
            ]}
          >
            <IkonGaris d={TUTUP} warna={t.w.abu} ukuran={22} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[gaya.isi, { opacity: v.teks }]}>
          <Text style={{ flex: 1, color: t.w.abu, fontSize: t.fs(14) }} numberOfLines={3}>
            {tr('{nama} dihapus', { nama })}
          </Text>
          <Pressable
            onPress={urungkan}
            style={({ pressed }) => [gaya.tombol, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={`${tr('Urungkan')}: ${nama}`}
          >
            <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(15), fontWeight: '600' }}>{tr('Urungkan')}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const gaya = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: TINGGI },
  isi: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tombol: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  hantu: { position: 'absolute', left: 14, right: 14, top: 0, height: TINGGI, justifyContent: 'center' },
});
