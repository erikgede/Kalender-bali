import { useEffect, useRef } from 'react';
import { Animated, Easing, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePapanKetikWeb } from '@/papan-ketik-web';
import { BIDANG } from '@/tema';

/** Tinggi dock di kolom kanan saat mendatar (tanpa area aman bawah). */
export const TINGGI_DOCK_MENDATAR = 60;
/** Ruang di bawah bidang ring untuk label "Wuku ..." di 10 ring. */
export const RUANG_WUKU = 30;
/** Jarak minimal dari tepi kiri/kanan saat mendatar, di luar area aman (kamera/poni iPhone, navigasi Android). */
export const TEPI_MENDATAR = 16;

/**
 * Mendatar = layar lebih lebar dari tingginya (HP dimiringkan, tablet mendatar, jendela web lebar).
 * Ring (atau grid mode bulan) di kolom kiri setinggi layar; bilah atas, kartu rahinan dan dock di kolom kanan.
 * Papan ketik yang terbuka (web) tidak dihitung, supaya tata letak tidak berganti saat mengetik.
 * Demo GitHub Pages memakai aturan yang sama (docs/fit.js).
 */
export function useTataLetak() {
  const { width, height } = useWindowDimensions();
  const sisi = useSafeAreaInsets();
  const papan = usePapanKetikWeb();
  const tinggi = height + papan;
  const mendatar = width > tinggi * 1.15;
  // Dua kolom sama lebar (50/50). Tepi kiri/kanan = area aman + jarak minimal.
  const tepiKiri = sisi.left + TEPI_MENDATAR;
  const tepiKanan = sisi.right + TEPI_MENDATAR;
  const kiri = mendatar ? Math.round(width / 2) : 0;
  const ruangTinggi = tinggi - sisi.top - sisi.bottom - 16 - RUANG_WUKU;
  const ruangLebar = kiri - tepiKiri - TEPI_MENDATAR / 2;
  const lebarRing = Math.max(160, Math.min(ruangLebar, (ruangTinggi * BIDANG.lebar) / BIDANG.tinggi));
  return { mendatar, kiri, lebarRing, tepiKiri, tepiKanan };
}

/** true bila tata letak dua kolom (mendatar) dipakai. */
export function useMendatar() {
  return useTataLetak().mendatar;
}

/**
 * Transisi saat HP diputar (tegak <-> mendatar): isi layar langsung memakai tata letak baru lalu muncul pelan
 * (pudar ~0,24 dtk), jadi lompatan susunan ring/kartu tidak terlihat patah. Kembalikan nilai untuk `opacity`.
 */
export function useTransisiPutar(mendatar: boolean, aktif = true) {
  const v = useRef(new Animated.Value(1)).current;
  const awal = useRef(mendatar);
  useEffect(() => {
    if (awal.current === mendatar) return;
    awal.current = mendatar;
    if (!aktif) return;
    v.stopAnimation();
    v.setValue(0);
    Animated.timing(v, {
      toValue: 1,
      duration: 240,
      delay: 40,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [mendatar, aktif, v]);
  return v;
}
