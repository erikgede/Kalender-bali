import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hariDalamMinggu, hitungHari, jumlahHariBulan, samaTanggal, type Tanggal } from '@/mesin';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonGaris, IkonPanah } from './Ikon';
import { namaBulanPendek, tr } from '@/bahasa';

const NAMA = Array.from({ length: 12 }, (_, i) => i);
const NAMA_PANJANG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
export const TAHUN_MIN = 1950;
export const TAHUN_MAX = 2100;
const TINGGI_ROL = 44;
/** Tahun yang Purnama/Tilem-nya sudah dari tabel resmi; di luar ini perkiraan. */
const bertabel = (th: number) => th >= 2026 && th <= 2027;

function useMuncul(dari: number) {
  const { gerak } = useTema();
  const v = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (gerak)
      Animated.timing(v, {
        toValue: 1,
        duration: 240,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: true,
      }).start();
  }, [v, gerak]);
  return {
    opacity: v,
    transform: [
      {
        translateY: v.interpolate({
          inputRange: [0, 1],
          outputRange: [dari, 0],
        }),
      },
    ],
  };
}

/** Grid 12 bulan mini setahun (Purnama putih, Tilem merah); ketuk bulan untuk membukanya. */
export function PemilihBulan({
  tahunAwal,
  bulanAktif,
  hariIni,
  pilih,
  tutup,
}: {
  tahunAwal: number;
  bulanAktif: { tahun: number; bulan: number };
  hariIni: Tanggal;
  pilih: (b: { tahun: number; bulan: number }) => void;
  tutup: () => void;
}) {
  const t = useTema();
  const w = t.w;
  const g = useGaya(buatGaya);
  const { top, bottom } = useSafeAreaInsets();
  const mendatar = useMendatar();
  const [th, setTh] = useState(tahunAwal);
  const [rol, setRol] = useState(false);
  const muncul = useMuncul(16);

  const bulanMini = useMemo(
    () =>
      NAMA.map((_, bi) => {
        const awal: Tanggal = { tahun: th, bulan: bi + 1, hari: 1 };
        const sel: ({
          n: number;
          fasa: 'P' | 'T' | null;
          kini: boolean;
          minggu: boolean;
        } | null)[] = [];
        for (let k = 0; k < hariDalamMinggu(awal); k++) sel.push(null);
        const nd = jumlahHariBulan(th, bi + 1);
        for (let d = 1; d <= nd; d++) {
          const tg = { tahun: th, bulan: bi + 1, hari: d };
          const s = hitungHari(tg).sasih;
          sel.push({
            n: d,
            fasa: s.purnama ? 'P' : s.tilem ? 'T' : null,
            kini: samaTanggal(tg, hariIni),
            minggu: hariDalamMinggu(tg) === 0,
          });
        }
        return sel;
      }),
    [th, hariIni],
  );

  const kolom = mendatar ? 6 : 3;
  return (
    <Animated.View
      style={[g.layar, { paddingTop: top + 8, paddingBottom: Math.max(bottom, 12) }, muncul]}
      accessibilityViewIsModal
    >
      <View style={g.kepala}>
        <Pressable
          accessibilityLabel={tr('Tahun sebelumnya')}
          onPress={() => setTh((y) => Math.max(TAHUN_MIN, y - 1))}
          style={g.nav}
          hitSlop={6}
        >
          <IkonPanah warna={w.merah} arah="kiri" tinggi={18} />
        </Pressable>
        <Pressable accessibilityLabel={tr('Pilih tahun')} accessibilityRole="button" onPress={() => setRol(true)} style={g.tahun}>
          <Text style={g.tahunTeks}>{th}</Text>
          <IkonGaris d="M4 8l8 8 8-8" warna={w.amber} ukuran={13} />
        </Pressable>
        <Pressable
          accessibilityLabel={tr('Tahun berikutnya')}
          onPress={() => setTh((y) => Math.min(TAHUN_MAX, y + 1))}
          style={g.nav}
          hitSlop={6}
        >
          <IkonPanah warna={w.merah} arah="kanan" tinggi={18} />
        </Pressable>
      </View>
      <Text style={g.sub}>
        Saka {th - 79}/{th - 78} · {tr('ketuk bulan untuk membuka')}
      </Text>
      <ScrollView contentContainerStyle={g.isi}>
        <View style={g.grid}>
          {bulanMini.map((sel, bi) => {
            const aktif = th === bulanAktif.tahun && bi + 1 === bulanAktif.bulan;
            const sekarang = th === hariIni.tahun && bi + 1 === hariIni.bulan;
            return (
              <Pressable
                key={bi}
                onPress={() => pilih({ tahun: th, bulan: bi + 1 })}
                accessibilityRole="button"
                accessibilityLabel={`${NAMA_PANJANG[bi]} ${th}`}
                style={({ pressed }) => [g.bulan, { width: `${100 / kolom}%` }, pressed && { opacity: 0.6 }]}
              >
                <View style={[g.bulanDalam, aktif && { backgroundColor: w.kartu }]}>
                  <Text style={[g.namaBulan, { color: aktif ? w.amber : sekarang ? w.merah : w.fg }]}>{namaBulanPendek(bi)}</Text>
                  <View style={g.hari}>
                    {sel.map((c, i) => (
                      <View key={i} style={g.selWadah}>
                        {c && (
                          <View
                            style={[
                              g.sel,
                              c.fasa === 'P' && { backgroundColor: w.purnama },
                              c.fasa === 'T' && { backgroundColor: w.tilem },
                              c.kini &&
                                c.fasa && {
                                  borderWidth: 1.5,
                                  borderColor: w.amber,
                                },
                            ]}
                          >
                            <Text
                              style={[
                                g.angka,
                                c.fasa === 'P'
                                  ? { color: '#000' }
                                  : c.fasa === 'T'
                                    ? { color: '#fff' }
                                    : c.kini
                                      ? { color: w.amber, fontWeight: '800' }
                                      : c.minggu
                                        ? { color: w.minggu }
                                        : null,
                              ]}
                            >
                              {c.n}
                            </Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={g.legenda}>
          <View style={[g.bulat, { backgroundColor: w.purnama }]} />
          <Text style={g.legendaTeks}>Purnama</Text>
          <View style={[g.bulat, { backgroundColor: w.tilem, marginLeft: 10 }]} />
          <Text style={g.legendaTeks}>Tilem</Text>
        </View>
        {!bertabel(th) && <Text style={g.perkiraan}>{tr('Purnama dan Tilem tahun ini masih perkiraan.')}</Text>}
      </ScrollView>
      <Pressable onPress={tutup} accessibilityRole="button" style={g.tutup}>
        <Text style={g.tutupTeks}>{tr('Tutup')}</Text>
      </Pressable>
      {rol && (
        <RollerTahun
          awal={th}
          tutup={() => setRol(false)}
          pilih={(y) => {
            setTh(y);
            setRol(false);
          }}
        />
      )}
    </Animated.View>
  );
}

/** Roller tahun 1950–2100 di lembar bawah; tahun di luar tabel resmi diberi label perkiraan. */
export function RollerTahun({ awal, pilih, tutup }: { awal: number; pilih: (th: number) => void; tutup: () => void }) {
  const t = useTema();
  const g = useGaya(buatGaya);
  const { bottom } = useSafeAreaInsets();
  const [th, setTh] = useState(awal);
  const gulir = useRef<ScrollViewInstance>(null);
  const muncul = useMuncul(60);
  const tahun = useMemo(() => Array.from({ length: TAHUN_MAX - TAHUN_MIN + 1 }, (_, i) => TAHUN_MIN + i), []);

  useEffect(() => {
    const id = setTimeout(
      () =>
        gulir.current?.scrollTo({
          y: (awal - TAHUN_MIN) * TINGGI_ROL,
          animated: false,
        }),
      30,
    );
    return () => clearTimeout(id);
  }, [awal]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = Math.min(TAHUN_MAX, Math.max(TAHUN_MIN, TAHUN_MIN + Math.round(e.nativeEvent.contentOffset.y / TINGGI_ROL)));
    if (y !== th) setTh(y);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={[StyleSheet.absoluteFill, g.latar]} onPress={tutup} accessibilityLabel={tr('Tutup')} />
      <Animated.View style={[g.lembar, { paddingBottom: Math.max(bottom, 16) + 8 }, muncul]} accessibilityViewIsModal>
        <View style={g.pegangan} />
        <View style={g.rolKepala}>
          <Pressable onPress={tutup} style={g.rolTombol} accessibilityRole="button">
            <Text style={[g.rolAksi, { color: t.w.fg2 }]}>{tr('Batal')}</Text>
          </Pressable>
          <Text style={g.rolJudul}>{tr('Pilih tahun')}</Text>
          <Pressable onPress={() => pilih(th)} style={g.rolTombol} accessibilityRole="button">
            <Text style={[g.rolAksi, { color: t.w.amber, fontWeight: '700' }]}>{tr('Pilih')}</Text>
          </Pressable>
        </View>
        <View style={g.rolWadah}>
          <View pointerEvents="none" style={g.rolSorot} />
          <ScrollView
            ref={gulir}
            showsVerticalScrollIndicator={false}
            snapToInterval={TINGGI_ROL}
            decelerationRate="fast"
            onScroll={onScroll}
            scrollEventThrottle={32}
            contentContainerStyle={{ paddingVertical: TINGGI_ROL * 2 }}
          >
            {tahun.map((y) => {
              const jarak = Math.abs(y - th);
              return (
                <Pressable
                  key={y}
                  style={g.rolBaris}
                  onPress={() => {
                    setTh(y);
                    gulir.current?.scrollTo({
                      y: (y - TAHUN_MIN) * TINGGI_ROL,
                      animated: true,
                    });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${y}${bertabel(y) ? '' : ', ' + tr('perkiraan')}`}
                  accessibilityState={{ selected: y === th }}
                >
                  <Text
                    style={[y === th ? g.rolAktif : g.rolTahun, jarak === 1 && { opacity: 0.7 }, jarak > 1 && { opacity: 0.4 }]}
                  >
                    {y}
                  </Text>
                  {!bertabel(y) && <Text style={g.rolKira}>{tr('perkiraan')}</Text>}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <Text style={g.rolCatatan}>{tr('1950–2100 · sudah bertabel: 2026–2027, lainnya perkiraan')}</Text>
      </Animated.View>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    layar: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: w.bg,
      zIndex: 60,
    },
    kepala: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
    },
    nav: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tahun: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    tahunTeks: { color: w.fg, fontSize: t.fs(26), fontWeight: '700' },
    sub: {
      textAlign: 'center',
      color: w.fg2,
      opacity: 0.75,
      fontSize: t.fs(12),
      marginBottom: 8,
    },
    isi: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      width: '100%',
      maxWidth: 900,
      alignSelf: 'center',
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
    bulan: { paddingHorizontal: 5 },
    bulanDalam: { borderRadius: 12, paddingVertical: 6, paddingHorizontal: 2 },
    namaBulan: {
      fontSize: t.fs(13),
      fontWeight: '700',
      marginLeft: 3,
      marginBottom: 4,
    },
    hari: { flexDirection: 'row', flexWrap: 'wrap' },
    selWadah: {
      width: `${100 / 7}%`,
      height: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sel: {
      width: 14,
      height: 14,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
    },
    angka: { fontSize: 8.5, color: w.fg, fontVariant: ['tabular-nums'] },
    legenda: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      marginTop: 16,
      marginBottom: 6,
    },
    bulat: { width: 10, height: 10, borderRadius: 5 },
    legendaTeks: { color: w.fg2, fontSize: t.fs(12) },
    perkiraan: {
      textAlign: 'center',
      color: w.amber,
      fontSize: t.fs(11),
      marginBottom: 12,
    },
    tutup: {
      alignSelf: 'center',
      minWidth: 140,
      height: 44,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: w.garis3,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
    },
    tutupTeks: { color: w.fg, fontSize: t.fs(15), fontWeight: '600' },
    latar: { backgroundColor: 'rgba(0,0,0,0.6)' },
    lembar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      alignSelf: 'center',
      maxWidth: 640,
      marginHorizontal: 'auto',
      backgroundColor: w.kartu,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 8,
    },
    pegangan: {
      width: 40,
      height: 5,
      borderRadius: 3,
      backgroundColor: w.garis3,
      alignSelf: 'center',
      marginBottom: 6,
    },
    rolKepala: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 8,
    },
    rolTombol: { height: 44, paddingHorizontal: 12, justifyContent: 'center' },
    rolAksi: { fontSize: t.fs(16) },
    rolJudul: { color: w.fg, fontSize: t.fs(16), fontWeight: '700' },
    rolWadah: { height: TINGGI_ROL * 5, marginHorizontal: 16, marginTop: 6 },
    rolSorot: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: TINGGI_ROL * 2,
      height: TINGGI_ROL,
      borderRadius: 12,
      backgroundColor: w.garis2,
    },
    rolBaris: {
      height: TINGGI_ROL,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    rolTahun: { color: w.fg2, fontSize: t.fs(18) },
    rolAktif: { color: w.fg, fontSize: t.fs(22), fontWeight: '700' },
    rolKira: { color: w.fg2, fontSize: t.fs(11) },
    rolCatatan: {
      textAlign: 'center',
      color: w.fg2,
      opacity: 0.75,
      fontSize: t.fs(11),
      marginTop: 10,
    },
  });
};
