import { useEffect, useMemo, useRef } from 'react';
import { useSasaranBola } from './BolaPeraga';
import { Animated, Easing, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { URIP_PANCAWARA, URIP_SAPTAWARA, hariDalamMinggu, teksPenanggal, type HariBali } from '@/mesin';
import { useEja } from '@/state/pengaturan';
import { getarHari, useGetar } from '@/getar';
import { useTema } from '@/tema';
import { bahasaAktif, namaBulan, namaHari, tr } from '@/bahasa';

/** Angka serif (pemilik suka: kesan nostalgia, padu modern-klasik). */
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "DejaVu Serif", "Times New Roman", serif' });

/**
 * Pop-out tanggal mode bulan (redesain 18 Des): susunan kalender cetak Bali. Urip kiri atas, wuku kanan atas,
 * Triwara & Pancawara besar, kolom kiri (sadwara, ingkel, ekawara, dasawara, astawara) dan kanan (caturwara, bhatara,
 * dwiwara, penanggal merah, sangawara), angka serif besar di tengah, sasih merah kiri bawah, Saka kanan bawah.
 * Gelap = kartu putih, terang = kartu hitam. Geser kiri/kanan = hari sesudah/sebelum (seragam dengan beranda).
 */
export function PopoutTanggal({ hari, tutup, gantiHari }: { hari: HariBali; tutup: () => void; gantiHari: (d: number) => void }) {
  const sasaranX = useSasaranBola('xPopout');
  const { w, terang, gerak } = useTema();
  const eja = useEja();
  const bg = terang ? '#000000' : '#F5F1E8';
  const fg = terang ? '#F5F1E8' : '#000000';
  const abu = terang ? '#9A968C' : '#6E685C';
  const merah = w.merah;
  // Purnama ikut latar kartu: kartu hitam (tema terang) = putih, kartu ivory (tema gelap) = kuning (19 Des).
  const purnama = terang ? '#FFFFFF' : '#D1AF38';
  const garis = terang ? '#2A2A2A' : '#E4DED1';
  const p = hari.pawukon;
  const ww = hari.wewaran.map(eja);
  const t = hari.tanggal;
  const s = hari.sasih;
  const angkaPen = s.penanggal?.length ? s.penanggal.join('/') : s.pangelong?.length ? s.pangelong.join('/') : '';

  const muncul = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!gerak) return;
    Animated.timing(muncul, { toValue: 1, duration: 200, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [gerak, muncul]);
  // Getar saat hari berganti lewat geser (20 Des): "tik" ringan; sedikit lebih terasa saat tiba di hari ini atau tanggal 1.
  const getar = useGetar();
  const kunciTgl = `${t.tahun}-${t.bulan}-${t.hari}`;
  const kunciAwal = useRef(kunciTgl);
  useEffect(() => {
    if (kunciAwal.current === kunciTgl) return;
    kunciAwal.current = kunciTgl;
    const k = new Date();
    const hariIni = k.getFullYear() === t.tahun && k.getMonth() + 1 === t.bulan && k.getDate() === t.hari;
    getar(getarHari(t.hari, hariIni));
  }, [kunciTgl]); // eslint-disable-line react-hooks/exhaustive-deps
  const geserX = useRef(new Animated.Value(0)).current;
  const ganti = useRef(gantiHari);
  ganti.current = gantiHari;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderMove: (_, g) => geserX.setValue(g.dx * 0.35),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > 40) ganti.current(g.dx < 0 ? 1 : -1);
          Animated.spring(geserX, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
        },
        onPanResponderTerminate: () => Animated.spring(geserX, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start(),
      }),
    [geserX],
  );

  const kecil = { color: fg, fontSize: 14, fontWeight: '600' as const, lineHeight: 25 };
  const judulTgl =
    bahasaAktif() === 'en' ? `${namaBulan(t.bulan - 1)} ${t.hari}, ${t.tahun}` : `${t.hari} ${namaBulan(t.bulan - 1)} ${t.tahun}`;
  const kiri: [string, string][] = [
    ['Sadwara', ww[5]],
    ['Ingkel', hari.ingkel],
    ['Ekawara', ww[0] || '—'],
    ['Dasawara', ww[9]],
    ['Astawara', ww[7]],
  ];
  const kanan: [string, string, boolean?][] = [
    ['Caturwara', ww[3]],
    ['Bhatara', hari.bhatara],
    ['Dwiwara', ww[1]],
    [teksPenanggal(s), angkaPen, true],
    ['Sangawara', ww[8]],
  ];
  return (
    <Animated.View
      {...pan.panHandlers}
      style={[
        gaya.kartu,
        { backgroundColor: bg, borderColor: terang ? '#2A2A2A' : 'transparent' },
        {
          opacity: muncul,
          transform: [{ translateX: geserX }, { scale: muncul.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
        },
      ]}
      accessibilityViewIsModal
      accessibilityLabel={`${namaHari(hariDalamMinggu(t))} ${judulTgl}, ${ww[6]} ${ww[4]} ${hari.wuku}, ${ww[2]}, Urip ${p.urip}, Sasih ${s.sasih}, ${teksPenanggal(s)}, Saka ${s.tahunSaka}`}
    >
      <View style={[gaya.kepala, { borderBottomColor: garis }]}>
        <Text style={{ color: abu, fontSize: 12, letterSpacing: 1.4 }}>
          {`${ww[6]} · ${namaHari(hariDalamMinggu(t))}`.toUpperCase()}
        </Text>
        <Text style={{ color: fg, fontSize: 17, fontWeight: '700', marginTop: 2 }}>{judulTgl}</Text>
        <Pressable
          ref={sasaranX}
          onPress={tutup}
          accessibilityRole="button"
          accessibilityLabel={tr('Tutup')}
          hitSlop={8}
          style={[gaya.x, { backgroundColor: terang ? '#2A2A2A' : '#ECE7DC' }]}
        >
          <Svg width={12} height={12} viewBox="0 0 12 12">
            <Path d="M2 2l8 8M10 2l-8 8" stroke={terang ? '#C9C1AF' : '#6E685C'} strokeWidth={2} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </View>
      <View style={gaya.baris}>
        <Text style={[kecil, { fontWeight: '600', fontSize: 13 }]}>
          Urip {p.urip} = {ww[6]} {URIP_SAPTAWARA[p.saptawara]} + {ww[4]} {URIP_PANCAWARA[p.pancawara]}
        </Text>
        <Text style={[kecil, { fontWeight: '600', fontSize: 13 }]}>{hari.wuku}</Text>
      </View>
      <View style={gaya.baris}>
        <Text style={{ color: fg, fontSize: 25, fontWeight: '700' }}>{ww[2]}</Text>
        <Text style={{ color: fg, fontSize: 25, fontWeight: '700' }}>{ww[4]}</Text>
      </View>
      <View style={gaya.tengah}>
        <View style={{ flex: 1 }}>
          {kiri.map(([l, v]) => (
            <Text key={l} style={kecil} accessibilityLabel={`${l} ${v}`}>
              {v}
            </Text>
          ))}
        </View>
        {/* Kolom kiri & kanan sama lebar (flex 1), jadi angka tepat di tengah kartu (pemilik 29 Des). */}
        <View style={gaya.wadahAngka}>
          <View style={{ flexDirection: 'row' }}>
            {/* Dua digit dirapatkan 6 px. Tiap digit Text sendiri: letterSpacing menambah ruang di ujung (beda tiap OS)
                sehingga angka tidak lagi di tengah. */}
            {String(t.hari)
              .split('')
              .map((d, i) => (
                <Text
                  key={i}
                  allowFontScaling={false}
                  style={{ color: fg, fontSize: 96, lineHeight: 104, fontFamily: SERIF, fontWeight: '700', marginLeft: i ? -6 : 0 }}
                >
                  {d}
                </Text>
              ))}
            {(s.purnama || s.tilem) && (
              <View
                style={[
                  gaya.bulat,
                  s.purnama
                    ? { backgroundColor: purnama, borderColor: purnama }
                    : { backgroundColor: merah, borderColor: merah },
                ]}
              />
            )}
          </View>
          {(s.purnama || s.tilem) && (
            <Text style={[gaya.namaBulat, { color: abu }]}>{s.purnama ? 'PURNAMA' : 'TILEM'}</Text>
          )}
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          {kanan.map(([l, v, m]) => (
            <Text key={l} style={[kecil, m && { color: merah, fontWeight: '700' }]} accessibilityLabel={`${l} ${v}`}>
              {v}
            </Text>
          ))}
        </View>
      </View>
      <View style={[gaya.baris, { alignItems: 'flex-end', marginTop: 6 }]}>
        <Text style={{ color: merah, fontSize: 24, fontWeight: '700' }}>
          {s.sasih}
          {s.nampih ? <Text style={{ fontSize: 12 }}> (nampih)</Text> : null}
        </Text>
        <Text style={[kecil, { fontWeight: '600', fontSize: 15 }]}>Saka {s.tahunSaka}</Text>
      </View>
      <Text style={{ color: abu, fontSize: 11.5, textAlign: 'center', marginTop: 10 }}>‹ {tr('geser kiri/kanan = hari lain')} ›</Text>
    </Animated.View>
  );
}

const gaya = StyleSheet.create({
  kartu: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  kepala: { alignItems: 'center', paddingBottom: 10, borderBottomWidth: 1, marginBottom: 10 },
  x: {
    position: 'absolute',
    right: -6,
    top: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tengah: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  wadahAngka: { alignItems: 'center', justifyContent: 'center' },
  // Di luar alur, supaya angka tidak terdorong naik saat Purnama/Tilem.
  namaBulat: { position: 'absolute', bottom: -12, left: -20, right: -20, textAlign: 'center', fontSize: 11, letterSpacing: 1.4 },
  bulat: { position: 'absolute', right: -14, top: 8, width: 20, height: 20, borderRadius: 10, borderWidth: 1.5 },
});
