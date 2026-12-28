import { useEffect, useMemo, useRef } from 'react';
import { PanResponder } from 'react-native';
import { Simbol, simbolNama } from './Simbol';
import { Animated, BackHandler, Easing, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hariRahinan, hitungHari, hariDalamMinggu, nomorHari, type Tanggal } from '@/mesin';
import { KET_CUTI, KET_LIBUR, PENJELASAN, cocokKamus, kunciPenjelasan } from '@/penjelasan/isi';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';
import { bahasaAktif, namaBulanPendek, namaHari, tr } from '@/bahasa';
import { useBukaTanggal, kapan } from './BarisTanggal';
import { IkonGaris, PATH } from './Ikon';
import { IkonX } from './TombolX';
import { SPONSOR_TAMPIL } from '@/toko';
import { RuangSponsor } from './RuangSponsor';

function labelPanjang(t: Tanggal) {
  const h = namaHari(hariDalamMinggu(t));
  const b = namaBulanPendek(t.bulan - 1);
  return bahasaAktif() === 'en' ? `${h}, ${b} ${t.hari}, ${t.tahun}` : `${h}, ${t.hari} ${b} ${t.tahun}`;
}

/**
 * Lembar penjelasan singkat rahinan: nama, tanggal, makna, persembahyangan umum, lalu ruang sponsor.
 * Dibuka dari daftar kartu rahinan di beranda, Rahinan setahun, Purnama dan Tilem, dan Kamus rahinan.
 */
export function LembarRahinan({ diDaftar }: { diDaftar?: boolean } = {}) {
  const { lembar, setLembar, hariIni } = useKalender();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const { bottom, top } = useSafeAreaInsets();
  const tinggi = useWindowDimensions().height;
  const bukaTanggal = useBukaTanggal();
  const muncul = useRef(new Animated.Value(0)).current;
  // Garis pegangan di atas lembar: geser ke bawah untuk menutup (lembar mengikuti jari), seperti panel lain.
  const tarik = useRef(new Animated.Value(0)).current;
  const tutupRef = useRef(() => {});
  tutupRef.current = () => setLembar(null);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx) * 1.2,
        onPanResponderMove: (_, g) => tarik.setValue(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 70 || g.vy > 0.5)
            Animated.timing(tarik, { toValue: 600, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
              tutupRef.current();
              tarik.setValue(0);
            });
          else Animated.spring(tarik, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
        },
        onPanResponderTerminate: () => Animated.spring(tarik, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start(),
      }),
    [tarik],
  );

  useEffect(() => {
    if (!lembar) return;
    muncul.setValue(t.gerak ? 0 : 1);
    if (t.gerak)
      Animated.timing(muncul, { toValue: 1, duration: 240, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
    const b = BackHandler.addEventListener('hardwareBackPress', () => {
      setLembar(null);
      return true;
    });
    return () => b.remove();
  }, [lembar, t.gerak, muncul, setLembar]);

  const isi = useMemo(() => {
    if (!lembar) return null;
    const kunci = lembar.kunci ?? kunciPenjelasan(lembar.nama);
    const p = PENJELASAN[kunci] ?? PENJELASAN.libur;
    let tanggal = lembar.tanggal;
    let berikut = false;
    if (!tanggal) {
      // Dari Kamus: tanggal berikutnya (hari ini termasuk) dalam ~14 bulan.
      const h = hariRahinan(hariIni, 430).find((x) => x.rahinan.some((r) => cocokKamus(kunci, r.nama)));
      if (h) {
        tanggal = h.tanggal;
        berikut = true;
      }
    }
    let ket = '';
    if (tanggal) {
      const h = hitungHari(tanggal);
      const sisa = nomorHari(tanggal) - nomorHari(hariIni);
      ket = berikut
        ? `${tr('Berikutnya')}: ${labelPanjang(tanggal)} · ${kapan(sisa)}`
        : `${labelPanjang(tanggal)} · ${h.wewaran[6]} ${h.wewaran[4]}, wuku ${h.wuku}`;
    }
    return { p, tanggal, ket, kunci };
  }, [lembar, hariIni]);

  if (!lembar || !isi) return null;
  // Lembar dari daftar kartu digambar di dalam Modal daftar (di atasnya); salinan global diam.
  if (!!lembar.dariDaftar !== !!diDaftar) return null;
  const { p, tanggal, ket } = isi;
  const libur = p.jenis === 'Libur' || !!lembar.libur;
  const label =
    p.jenis === 'Libur'
      ? tr(lembar.libur ?? 'Libur nasional').toUpperCase()
      : p.jenis === 'Rahinan'
        ? tr('RAHINAN')
        : p.jenis === 'Hari raya'
          ? tr('HARI RAYA')
          : 'PURNAMA & TILEM';
  const tutup = () => setLembar(null);
  // Tutup lewat tombol/latar: pudar & turun 0,18 dtk ease-in, lalu dilepas.
  const tutupHalus = () =>
    t.gerak
      ? Animated.timing(muncul, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(tutup)
      : tutup();

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, gaya.redup, { opacity: muncul }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={tutupHalus} accessibilityLabel={tr('Tutup penjelasan')} />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          gaya.lembar,
          { bottom: bottom + 16, maxHeight: tinggi - top - bottom - 40 },
          {
            opacity: muncul,
            transform: [{ translateY: Animated.add(muncul.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }), tarik) }],
          },
        ]}
      >
        <View {...pan.panHandlers} style={gaya.areaPegangan} accessibilityLabel={tr('Geser garis ke bawah untuk menutup')}>
          <View style={gaya.pegangan} />
        </View>
        {/* ✕ sejajar garis pegangan di pojok kanan atas (pemilik 19 Des), tidak ikut tergulir. */}
        <Pressable onPress={tutupHalus} hitSlop={10} style={gaya.tutup} accessibilityRole="button" accessibilityLabel={tr('Tutup')}>
          <IkonX />
        </Pressable>
        <ScrollView contentContainerStyle={gaya.isi} bounces={false}>
          <View style={gaya.kepala}>
            <View style={gaya.lencana}>
              <Simbol
                jenis={simbolNama(lembar.nama, p.jenis === 'Libur' ? 'libur' : p.jenis === 'Hari raya' ? 'hari-raya' : 'rahinan')}
                ukuran={44}
              />
            </View>
            <Text style={gaya.label}>{label}</Text>
            {lembar.libur && p.jenis !== 'Libur' && (
              <View style={gaya.tagLibur}>
                <Text style={gaya.tagLiburTeks}>{tr(lembar.libur)}</Text>
              </View>
            )}
          </View>
          {lembar.semua && lembar.semua.length > 1 && (
            <View style={gaya.pilihan}>
              {lembar.semua.map((n) => {
                const aktif = n === lembar.nama;
                return (
                  <Pressable
                    key={n}
                    onPress={() => !aktif && setLembar({ ...lembar, nama: n, kunci: undefined })}
                    accessibilityRole="button"
                    accessibilityState={{ selected: aktif }}
                    style={[gaya.chip, aktif && gaya.chipAktif]}
                  >
                    <Text style={[gaya.chipTeks, aktif && gaya.chipTeksAktif]}>{eja(n)}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <Text style={gaya.judul} accessibilityRole="header">
            {p.jenis === 'Libur' ? tr(lembar.nama) : eja(lembar.nama)}
          </Text>
          {ket ? <Text style={gaya.tanggal}>{eja(ket)}</Text> : null}
          <Text style={gaya.makna}>{eja(tr(p.makna))}</Text>
          {p.umum ? (
            <>
              <Text style={gaya.subjudul}>{tr('Persembahyangan umum').toUpperCase()}</Text>
              <Text style={gaya.makna}>{eja(tr(p.umum))}</Text>
            </>
          ) : null}
          {lembar.libur ? (
            <>
              <Text style={gaya.subjudul}>{tr(lembar.libur).toUpperCase()}</Text>
              <Text style={gaya.makna}>{tr(lembar.libur === 'Cuti bersama' ? KET_CUTI : KET_LIBUR)}</Text>
            </>
          ) : null}
          {tanggal && (
            <Pressable
              onPress={() => {
                lembar.tutupDaftar?.();
                tutup();
                bukaTanggal(tanggal);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [gaya.tombol, pressed && { opacity: 0.7 }]}
            >
              <Text style={gaya.tombolTeks}>{tr(lembar.lihatRing ? 'Lihat ring' : 'Lihat di kalender')}</Text>
            </Pressable>
          )}
          {SPONSOR_TAMPIL && (
            <View style={{ marginTop: 12 }}>
              <RuangSponsor />
            </View>
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    redup: { backgroundColor: 'rgba(0,0,0,0.55)' },
    lembar: {
      position: 'absolute',
      left: 12,
      right: 12,
      maxWidth: 560,
      alignSelf: 'center',
      marginHorizontal: 'auto',
      borderRadius: 24,
      backgroundColor: w.bg,
      borderWidth: 1,
      borderColor: w.garis3,
      overflow: 'hidden',
    },
    isi: { padding: 16, paddingTop: 2 },
    areaPegangan: { alignItems: 'center', paddingTop: 17, paddingBottom: 12, userSelect: 'none' } as object,
    pegangan: { width: 40, height: 5, borderRadius: 3, backgroundColor: w.garis3 },
    kepala: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    lencana: {
      width: 52,
      height: 52,
      borderRadius: 14,
      backgroundColor: t.terang ? w.garis : w.garis2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: { fontSize: t.fs(11.5), letterSpacing: 0.7, color: w.abu },
    tagLibur: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, borderWidth: 1, borderColor: w.tilem },
    tagLiburTeks: { fontSize: t.fs(10.5), fontWeight: '600', color: w.minggu },
    // Pusat ✕ (30px) = pusat garis pegangan (17 + 2,5 = 19,5).
    tutup: { position: 'absolute', top: 4.5, right: 14 },
    pilihan: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
    chip: { height: 32, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: w.garis3, justifyContent: 'center' },
    chipAktif: { backgroundColor: w.amber, borderColor: w.amber },
    chipTeks: { color: w.fg, fontSize: t.fs(13) },
    chipTeksAktif: { color: w.gelapTeks, fontWeight: '600' },
    judul: { color: w.fg, fontSize: t.fs(22), fontWeight: '700', marginTop: 8 },
    tanggal: { color: w.abu, fontSize: t.fs(13), marginTop: 2 },
    makna: { color: w.fg2, fontSize: t.fs(15), lineHeight: t.fs(22), marginTop: 10 },
    subjudul: { color: w.abu, fontSize: t.fs(12), letterSpacing: 0.6, marginTop: 16 },
    tombol: {
      marginTop: 16,
      height: 44,
      borderRadius: 12,
      backgroundColor: w.amber,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tombolTeks: { color: w.gelapTeks, fontSize: t.fs(15), fontWeight: '700' },
  });
};
