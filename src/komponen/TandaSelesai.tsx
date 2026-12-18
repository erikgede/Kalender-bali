import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, View } from 'react-native';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { SEMUA_ORIENTASI } from '@/tata-letak';
import { useBunyi } from '@/suara';

/** Lama tanda selesai tampil sebelum layar kembali (ms). */
export const LAMA_SELESAI = 1300;

const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);
const pantul = Easing.bezier(0.34, 1.56, 0.64, 1);
const HIJAU = '#3CCF7A';

/**
 * Tanda "selesai" setelah otonan/odalan tersimpan (rencana gerak 15 Des):
 * lingkaran hijau muncul memantul sekali, centang tergores kiri ke kanan, percikan emas tipis, lalu teks.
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
    bulat: new Animated.Value(0),
    pendek: new Animated.Value(0),
    panjang: new Animated.Value(0),
    percik: new Animated.Value(0),
    label: new Animated.Value(0),
  }).current;
  useEffect(() => {
    if (!tampil) return;
    const semua = Object.values(v);
    if (!t.gerak) {
      semua.forEach((a) => a.setValue(1));
      v.percik.setValue(0);
      return;
    }
    semua.forEach((a) => a.setValue(0));
    const a = (x: Animated.Value, delay: number, duration: number, easing = keluar) =>
      Animated.timing(x, { toValue: 1, delay, duration, easing, useNativeDriver: true });
    const anim = Animated.parallel([
      a(v.latar, 0, 200),
      a(v.bulat, 0, 500, pantul),
      a(v.pendek, 200, 120, Easing.linear),
      a(v.panjang, 320, 200),
      a(v.percik, 320, 500, Easing.out(Easing.quad)),
      a(v.label, 420, 300),
    ]);
    anim.start();
    return () => anim.stop();
  }, [tampil, t.gerak, v]);

  if (!tampil || !ada) return null;
  const percikOpa = v.percik.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 0] });
  const percikJauh = v.percik.interpolate({ inputRange: [0, 1], outputRange: [46, 60] });
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent supportedOrientations={[...SEMUA_ORIENTASI]}>
      <Animated.View style={[gaya.latar, { opacity: v.latar }]} accessibilityLiveRegion="polite" accessible accessibilityLabel={tr(teks)}>
        <View style={gaya.kotak}>
          {Array.from({ length: 8 }, (_, i) => (
            <Animated.View
              key={i}
              style={[
                gaya.percik,
                {
                  backgroundColor: t.w.amber,
                  opacity: percikOpa,
                  transform: [{ rotate: `${i * 45}deg` }, { translateY: Animated.multiply(percikJauh, -1) }],
                },
              ]}
            />
          ))}
          <Animated.View
            style={[
              gaya.bulat,
              {
                opacity: v.bulat.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
                transform: [{ scale: v.bulat.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
              },
            ]}
          >
            {/* Centang dari dua batang: kaki pendek lalu kaki panjang, masing-masing memanjang dari pangkalnya. */}
            <View style={gaya.centang}>
              <Animated.View style={[gaya.kaki, gaya.kakiPendek, { transform: [{ rotate: '45deg' }, { scaleX: v.pendek }] }]} />
              <Animated.View style={[gaya.kaki, gaya.kakiPanjang, { transform: [{ rotate: '-48deg' }, { scaleX: v.panjang }] }]} />
            </View>
          </Animated.View>
        </View>
        <Animated.Text
          style={[
            gaya.teks,
            {
              color: '#F5F1E8',
              fontSize: t.fs(17),
              opacity: v.label,
              transform: [{ translateY: v.label.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
            },
          ]}
        >
          {tr(teks)}
        </Animated.Text>
      </Animated.View>
    </Modal>
  );
}

const T = 9; // tebal garis centang
const gaya = StyleSheet.create({
  latar: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center' },
  kotak: { width: 130, height: 130, alignItems: 'center', justifyContent: 'center' },
  bulat: { width: 78, height: 78, borderRadius: 39, backgroundColor: HIJAU, alignItems: 'center', justifyContent: 'center' },
  centang: { width: 36, height: 30, marginLeft: 2, marginTop: 2 },
  kaki: { position: 'absolute', height: T, borderRadius: T / 2, backgroundColor: '#06200F', transformOrigin: `${T / 2}px ${T / 2}px` },
  kakiPendek: { width: 20, left: 1.7, top: 11.7 },
  kakiPanjang: { width: 34, left: 9.5, top: 19.5 },
  percik: { position: 'absolute', width: 4, height: 10, borderRadius: 2 },
  teks: { marginTop: 8, fontWeight: '600' } as const,
});
