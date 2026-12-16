import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useGaya, useTema, type Tema } from '@/tema';
import { tr } from '@/bahasa';

const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Denyut halus di belakang ikon tab Kalender: 3 kali, lalu berhenti. Tanpa gerak bila Animasi mati. */
export function DenyutTab() {
  const { gerak, w } = useTema();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!gerak) return;
    const satu = Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1100, easing: keluar, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(250),
    ]);
    const a = Animated.sequence([Animated.delay(600), Animated.loop(satu, { iterations: 3 })]);
    a.start();
    return () => a.stop();
  }, [v, gerak]);
  if (!gerak) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: w.amber,
        opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.6] }) }],
      }}
    />
  );
}

/** Gelembung di atas dock, menunjuk tab Kalender di tengah. Masuk ease-out sekali. */
export function GelembungKalender() {
  const t = useTema();
  const g = useGaya(buatGaya);
  const v = useRef(new Animated.Value(t.gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!t.gerak) return;
    const a = Animated.timing(v, { toValue: 1, delay: 400, duration: 240, easing: keluar, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [v, t.gerak]);
  // Jangkar setinggi 0 di tepi atas dock; gelembung menempel ke bawah jangkar dengan angka (bottom: 2).
  // Dulu bottom: '100%' di dalam pembungkus dock: di iPhone gelembung jatuh terlalu rendah dan tertutup dock.
  return (
    <View pointerEvents="none" style={g.jangkar}>
      <Animated.View
        pointerEvents="none"
        style={[
          g.wadah,
          { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] },
        ]}
        accessibilityLiveRegion="polite"
      >
        <View style={g.gelembung}>
          <Text style={g.teks}>{tr('Ketuk untuk ganti Ring ↔ Bulan')}</Text>
        </View>
        <View style={g.ekor} />
      </Animated.View>
    </View>
  );
}

const buatGaya = (t: Tema) =>
  StyleSheet.create({
    jangkar: { position: 'absolute', top: 0, left: 0, right: 0, height: 0, zIndex: 20, elevation: 20 },
    wadah: { position: 'absolute', bottom: 2, left: 0, right: 0, alignItems: 'center' },
    gelembung: { backgroundColor: t.w.amber, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
    teks: { color: t.w.gelapTeks, fontSize: Math.min(t.fs(13), 15), fontWeight: '600' },
    ekor: {
      width: 12,
      height: 12,
      backgroundColor: t.w.amber,
      transform: [{ rotate: '45deg' }],
      marginTop: -7,
    },
  });
