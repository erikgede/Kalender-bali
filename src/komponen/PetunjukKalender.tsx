import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useTema } from '@/tema';

const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);

/**
 * Denyut halus di belakang ikon tab Kalender: 3 denyut, diulang 3 kali dengan jeda 30 detik, lalu berhenti
 * (keputusan pemilik 16 Des: cukup simbol berdenyut, tanpa gelembung teks). Tanpa gerak bila Animasi mati.
 */
export function DenyutTab() {
  const { gerak, w } = useTema();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!gerak) return;
    const satu = () =>
      Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1100, easing: keluar, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(250),
    ]);
    const putaran = () => Animated.loop(satu(), { iterations: 3 });
    const a = Animated.sequence([
      Animated.delay(600),
      putaran(),
      Animated.delay(30000),
      putaran(),
      Animated.delay(30000),
      putaran(),
    ]);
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
