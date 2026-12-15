import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';
import { useTema } from '@/tema';

/**
 * Isi baru masuk dengan rumus gerak app: ease-out bezier(0.2, 0.8, 0.2, 1), 0,24 dtk, naik 8px + memudar masuk.
 * Pakai `key` agar animasi diulang saat isinya berganti. Sakelar Animasi mati / Kurangi gerak = langsung tampil.
 */
export function Muncul({ children }: { children: ReactNode }) {
  const { gerak } = useTema();
  const v = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!gerak) return v.setValue(1);
    const a = Animated.timing(v, { toValue: 1, duration: 240, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [v, gerak]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}
