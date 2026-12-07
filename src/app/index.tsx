import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IkonMenu, IkonPanah, IkonTambah } from '@/komponen/Ikon';
import { Jam } from '@/komponen/Jam';
import { KartuRahinan } from '@/komponen/KartuRahinan';
import { Ring3 } from '@/komponen/Ring3';
import { Ring10 } from '@/komponen/Ring10';
import { hitungHari } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { BIDANG, warna } from '@/tema';

const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const TINGGI_ATAS = 64;
const RUANG_KARTU = 150;

export default function Beranda() {
  const { tanggal, geser, setGeser, ring, setRing, kurangiGerak } = useKalender();
  const atas = useSafeAreaInsets().top;
  const { width } = useWindowDimensions();
  const [tinggi, setTinggi] = useState(0);
  const [tahan, setTahan] = useState(false);
  const gerak = !kurangiGerak;

  const h = useMemo(() => hitungHari(tanggal), [tanggal]);
  const sepuluh = ring === '10' || tahan;

  // Bidang ring diskalakan agar muat di lebar dan tinggi layar.
  const lebarMaks = Math.min(width, 520);
  const lebar = tinggi
    ? Math.min(lebarMaks, ((tinggi - TINGGI_ATAS - RUANG_KARTU) * BIDANG.lebar) / BIDANG.tinggi)
    : lebarMaks;
  const s = lebar / BIDANG.lebar;

  // Animasi ganti hari: masuk dari arah geser.
  const masuk = useRef(new Animated.Value(1)).current;
  const arah = useRef(1);
  // Di web, klik bisa tetap terpicu setelah geser; abaikan ketukan sesaat sesudah geser.
  const terakhirGeser = useRef(0);
  const gantiHari = useCallback(
    (d: number) => {
      arah.current = d;
      setGeser((g) => g + d);
      if (gerak) {
        masuk.setValue(0);
        Animated.timing(masuk, {
          toValue: 1,
          duration: 280,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          useNativeDriver: true,
        }).start();
      }
    },
    [gerak, masuk, setGeser],
  );

  // Geser: jari ke KIRI = hari berikutnya, jari ke KANAN = hari sebelumnya. Tidak pernah pindah ke mode bulan.
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderRelease: (_, g) => {
          terakhirGeser.current = Date.now();
          if (Math.abs(g.dx) > 40 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2) gantiHari(g.dx < 0 ? 1 : -1);
        },
        onPanResponderTerminationRequest: () => true,
      }),
    [gantiHari],
  );

  useEffect(() => {
    if (!sepuluh) setTahan(false);
  }, [sepuluh]);

  const purnama = h.sasih.purnama;
  const tilem = h.sasih.tilem;
  const titikRahinan = h.rahinan.filter((r) => r.jenis !== 'bulan');

  return (
    <View
      style={[gaya.akar, { paddingTop: atas }]}
      onLayout={(e: LayoutChangeEvent) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      <View style={gaya.atas}>
        <Pressable accessibilityLabel="Menu (segera)" disabled style={gaya.tombolAtas}>
          <View style={gaya.redup}>
            <IkonMenu warna={warna.fg} />
          </View>
        </Pressable>
        <Image source={require('@/assets/logo.png')} style={gaya.logo} resizeMode="contain" accessibilityLabel="Logo Bli Bali" />
        <Pressable accessibilityLabel="Tambah (segera)" disabled style={gaya.tombolAtas}>
          <View style={gaya.redup}>
            <IkonTambah warna={warna.fg} />
          </View>
        </Pressable>
      </View>

      <View style={{ width, height: BIDANG.tinggi * s, alignItems: 'center' }}>
        <Animated.View
          style={{
            width: lebar,
            height: BIDANG.tinggi * s,
            opacity: masuk.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
            transform: [
              {
                translateX: masuk.interpolate({
                  inputRange: [0, 1],
                  outputRange: [lebar * (arah.current > 0 ? 0.34 : -0.26), 0],
                }),
              },
            ],
          }}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => Date.now() - terakhirGeser.current > 350 && setRing(ring === '3' ? '10' : '3')}
            onLongPress={() => ring === '3' && setTahan(true)}
            onPressOut={() => setTahan(false)}
            delayLongPress={400}
            accessibilityRole="button"
            accessibilityHint="Ketuk untuk detail wewaran, tahan untuk melihat sebentar, geser untuk ganti hari"
          >
            {sepuluh ? (
              <Ring10 lebar={lebar} wewaran={h.wewaran} gerak={gerak && !tahan} />
            ) : (
              <>
                <Ring3 lebar={lebar} saptawara={h.wewaran[6]} pancawara={h.wewaran[4]} triwara={h.wewaran[2]} wuku={h.wuku} />
                <Jam skala={s} gerak={gerak} />
              </>
            )}

            <View pointerEvents="none" style={[gaya.tengah, { left: (BIDANG.cx - 60) * s, top: (BIDANG.cy - 55) * s, width: 120 * s, height: 110 * s }]}>
              <Text style={[gaya.bulan, { fontSize: 16 * s }]}>{BLN[tanggal.bulan - 1]}</Text>
              <View>
                <Text style={[gaya.tgl, { fontSize: 58 * s, lineHeight: 62 * s }]}>{tanggal.hari}</Text>
                {(purnama || tilem) && (
                  <View
                    style={[
                      gaya.bulatBulan,
                      { right: -13 * s, top: 4 * s, width: 12 * s, height: 12 * s },
                      purnama ? gaya.purnama : gaya.tilem,
                    ]}
                  />
                )}
              </View>
              <Text style={[gaya.bulan, { fontSize: 16 * s }]}>{tanggal.tahun}</Text>
              <View style={[gaya.titikBaris, { gap: 7 * s, marginTop: 3 * s }]}>
                {titikRahinan.slice(0, 4).map((r) => (
                  <View key={r.nama} style={{ width: 8 * s, height: 8 * s, borderRadius: 4 * s, backgroundColor: warna.merah }} />
                ))}
              </View>
            </View>
          </Pressable>
        </Animated.View>

        <Pressable accessibilityLabel="Hari sebelumnya" onPress={() => gantiHari(-1)} style={[gaya.panah, { left: 0, top: (BIDANG.cy - 22) * s }]} hitSlop={8}>
          <IkonPanah warna={warna.fg} arah="kiri" />
        </Pressable>
        <Pressable accessibilityLabel="Hari berikutnya" onPress={() => gantiHari(1)} style={[gaya.panah, { right: 0, top: (BIDANG.cy - 22) * s }]} hitSlop={8}>
          <IkonPanah warna={warna.fg} arah="kanan" />
        </Pressable>
      </View>

      <View style={gaya.bawah}>
        <KartuRahinan hari={h} geser={geser} lompat={(k) => gantiHari(k)} />
        {geser !== 0 && (
          <Pressable onPress={() => setGeser(0)} style={gaya.keHariIni} accessibilityRole="button">
            <Text style={gaya.teksHariIni}>Kembali ke hari ini</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const gaya = StyleSheet.create({
  akar: { flex: 1, backgroundColor: warna.bg },
  atas: {
    height: TINGGI_ATAS,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tombolAtas: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  redup: { opacity: 0.35 },
  logo: { width: 62, height: 55 },
  tengah: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  bulan: { color: warna.fg, lineHeight: undefined },
  tgl: { color: warna.fg, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
  bulatBulan: { position: 'absolute', borderRadius: 99 },
  purnama: { backgroundColor: warna.purnama, shadowColor: '#fff', shadowOpacity: 0.55, shadowRadius: 4 },
  tilem: { backgroundColor: warna.tilem, shadowColor: warna.tilem, shadowOpacity: 0.55, shadowRadius: 4 },
  titikBaris: { flexDirection: 'row', justifyContent: 'center', position: 'absolute', bottom: -6 },
  panah: { position: 'absolute', width: 22, height: 44, alignItems: 'center', justifyContent: 'center', opacity: 0.4 },
  bawah: { flex: 1, justifyContent: 'center', gap: 10 },
  keHariIni: { alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1, borderColor: warna.amber },
  teksHariIni: { color: warna.amber, fontSize: 13, fontWeight: '600' },
});
