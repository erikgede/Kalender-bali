import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Animated, Easing, Platform, useWindowDimensions } from 'react-native';
import { useTema } from '@/tema';

/**
 * Animasi masuk layar seperti demo: maju = masuk dari kanan (34%), mundur = masuk dari kiri (26%),
 * dengan pudar dari 0,35. Di HP asli Stack sudah punya animasi sendiri, jadi ini hanya untuk web.
 *
 * `awal`: arah saat layar pertama kali tampil ('maju' untuk layar fitur, null untuk beranda/bulan).
 * Setiap kali layar kembali difokuskan (mis. Kembali dari layar fitur), layar masuk dari kiri.
 */
export function useMasukLayar(awal: 'maju' | null) {
  const { gerak } = useTema();
  const { width } = useWindowDimensions();
  const aktif = Platform.OS === 'web' && gerak;
  const v = useRef(new Animated.Value(aktif && awal ? 0 : 1)).current;
  const dari = useRef(awal === 'maju' ? 0.34 : -0.26);
  const pertama = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (!aktif) return;
      if (pertama.current) {
        pertama.current = false;
        if (!awal) return;
      } else {
        dari.current = -0.26;
      }
      v.setValue(0);
      Animated.timing(v, {
        toValue: 1,
        duration: dari.current < 0 ? 280 : 300,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: true,
      }).start();
    }, [aktif, awal, v]),
  );

  return {
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
    transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [width * dari.current, 0] }) }],
  };
}

/** Penghitung yang naik setiap kali layar kembali difokuskan (bukan saat pertama tampil). */
export function useKembaliFokus(ubah: () => void) {
  const pertama = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (pertama.current) {
        pertama.current = false;
        return;
      }
      ubah();
    }, [ubah]),
  );
}
