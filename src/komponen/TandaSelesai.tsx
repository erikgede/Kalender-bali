import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { SEMUA_ORIENTASI } from '@/tata-letak';
import { useBunyi } from '@/suara';

/** Lama tanda selesai tampil sebelum layar kembali (ms). */
export const LAMA_SELESAI = 1300;

/** Lingkaran digambar dulu, lalu centangnya: 270 + 200 = 470 ms (pemilik 29 Des). */
const LAMA_LINGKARAN = 270;
const LAMA_CENTANG = 200;
const halus = Easing.bezier(0.4, 0, 0.2, 1);

const R = 34;
const KELILING = 2 * Math.PI * R;
const CENTANG = 'M25 41l10.5 10.5L56 30';
const PANJANG_CENTANG = Math.hypot(10.5, 10.5) + Math.hypot(20.5, 21.5);

const LingkaranGerak = Animated.createAnimatedComponent(Circle);
const GarisGerak = Animated.createAnimatedComponent(Path);

/**
 * Tanda "selesai" setelah otonan/odalan tersimpan: lingkaran kuning palet tergambar searah jarum jam, lalu centang.
 * Sakelar Animasi mati / Kurangi gerak: tampil diam.
 */
export function TandaSelesai({ tampil, teks }: { tampil: boolean; teks: string }) {
  const t = useTema();
  // Hilang sendiri setelah LAMA_SELESAI, walau layar pemanggil tidak berpindah.
  const [ada, setAda] = useState(false);
  const bunyi = useBunyi();
  useEffect(() => {
    if (!tampil) return setAda(false);
    setAda(true);
    bunyi('selesai');
    const w = setTimeout(() => setAda(false), LAMA_SELESAI);
    return () => clearTimeout(w);
  }, [tampil]);
  const v = useRef({
    latar: new Animated.Value(0),
    lingkaran: new Animated.Value(0),
    centang: new Animated.Value(0),
  }).current;
  useEffect(() => {
    if (!tampil) return;
    const semua = Object.values(v);
    if (!t.gerak) {
      semua.forEach((a) => a.setValue(1));
      return;
    }
    semua.forEach((a) => a.setValue(0));
    const anim = Animated.parallel([
      Animated.timing(v.latar, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      // Panjang garis SVG tidak bisa digerakkan driver native.
      Animated.sequence([
        Animated.timing(v.lingkaran, { toValue: 1, duration: LAMA_LINGKARAN, easing: halus, useNativeDriver: false }),
        Animated.timing(v.centang, { toValue: 1, duration: LAMA_CENTANG, easing: halus, useNativeDriver: false }),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [tampil, t.gerak, v]);

  if (!tampil || !ada) return null;
  const garis = (x: Animated.Value, panjang: number) => ({
    stroke: t.w.kuning,
    strokeWidth: 5,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeDasharray: `${panjang} ${panjang * 2}`,
    strokeDashoffset: x.interpolate({ inputRange: [0, 1], outputRange: [panjang, 0] }),
    // Ujung bulat tetap tampak sebagai titik saat panjangnya 0, jadi disembunyikan sampai mulai digambar.
    opacity: x.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 1, 1] }),
  });
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent supportedOrientations={[...SEMUA_ORIENTASI]}>
      <Animated.View style={[gaya.latar, { opacity: v.latar }]} accessibilityLiveRegion="polite" accessible accessibilityLabel={tr(teks)}>
        <Svg width={96} height={96} viewBox="0 0 80 80">
          <LingkaranGerak cx={40} cy={40} r={R} transform="rotate(-90 40 40)" {...garis(v.lingkaran, KELILING)} />
          <GarisGerak d={CENTANG} {...garis(v.centang, PANJANG_CENTANG)} />
        </Svg>
        <Animated.Text style={[gaya.teks, { fontSize: t.fs(17) }]}>{tr(teks)}</Animated.Text>
      </Animated.View>
    </Modal>
  );
}

const gaya = StyleSheet.create({
  latar: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center' },
  teks: { marginTop: 14, fontWeight: '600', color: '#F5F1E8' },
});
