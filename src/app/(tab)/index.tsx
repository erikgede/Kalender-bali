import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BilahAtas, TINGGI_ATAS } from '@/komponen/BilahAtas';
import { IkonPanah, IkonTangan } from '@/komponen/Ikon';
import { Jam } from '@/komponen/Jam';
import { KartuRahinan } from '@/komponen/KartuRahinan';
import { BarisTitik } from '@/komponen/BarisTitik';
import { Ring3 } from '@/komponen/Ring3';
import { Ring10 } from '@/komponen/Ring10';
import { NAMA_WEWARAN, hariDalamMinggu, hitungHari, teksPenanggal, tingkatHariRaya } from '@/mesin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKembaliFokus } from '@/gerak-layar';
import { useKalender } from '@/state/kalender';
import { RUANG_WUKU, TINGGI_DOCK_MENDATAR, useTataLetak } from '@/tata-letak';
import { useEja, usePengaturan } from '@/state/pengaturan';
import { BIDANG, useGaya, useTema, type Tema } from '@/tema';
import { namaBulanPendek, namaHari, tr } from '@/bahasa';

/** Tinggi kartu rahinan + slot tetap di bawahnya (tombol "Kembali ke hari ini" atau petunjuk ketuk). */
const RUANG_KARTU = 160;
/** Slot tetap untuk label penanggal/wuku di bawah bidang ring (tegak), supaya tidak tertutup kartu rahinan. */
const RUANG_PENANGGAL = 34;
/** Tinggi slot tombol "Kembali ke hari ini"/petunjuk: selalu ada, jadi kartu tidak ikut naik saat pindah hari. */
const SLOT_BAWAH = 44;
/** Panah ‹ › di dalam lingkaran tengah, tepat di samping angka tanggal (usulan pemilik 8 Des). */
const JARAK_PANAH = 52;
/** Kunci lama dipertahankan: hitungan ketukan ring untuk menyembunyikan petunjuk (sama dengan demo). */
const KUNCI_KETUK = 'kb-hint-tahan';
const EMPAT_BELAS_HARI = 14 * 864e5;

function bacaKetuk(v: string | null, ulang: number): { n: number; last: number } {
  try {
    const d = v ? JSON.parse(v) : null;
    if (d && typeof d.n === 'number' && typeof d.last === 'number' && d.last >= ulang) return d;
  } catch {}
  return { n: 0, last: 0 };
}
function perluPetunjuk(v: string | null, ulang: number) {
  const d = bacaKetuk(v, ulang);
  return d.n < 3 || Date.now() - d.last > EMPAT_BELAS_HARI;
}

/** Baris petunjuk dengan tangan yang mengetuk-ngetuk: "Ketuk untuk detail wewaran". */
function PetunjukKetuk({ onPress }: { onPress: () => void }) {
  const t = useTema();
  const tekan = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!t.gerak) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(tekan, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(tekan, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.delay(250),
        Animated.timing(tekan, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.delay(1000),
        Animated.timing(tekan, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.delay(500),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [tekan, t.gerak]);
  const skala = tekan.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.84],
  });
  const turun = tekan.interpolate({ inputRange: [0, 1], outputRange: [0, 2] });
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        minHeight: 44,
        marginHorizontal: 26,
        opacity: 0.75,
      }}
    >
      <Animated.View style={{ transform: [{ translateY: turun }, { scale: skala }] }}>
        <IkonTangan warna={t.w.fg2} />
      </Animated.View>
      <Text
        style={{
          color: t.w.fg2,
          fontSize: t.fs(13.5),
          textAlign: 'center',
          flexShrink: 1,
        }}
      >
        {tr('Ketuk untuk detail wewaran')}
      </Text>
    </Pressable>
  );
}

export default function Beranda() {
  const { tanggal, geser, setGeser, ring, setRing } = useKalender();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const { top: atas, bottom: bawahAman } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tinggi, setTinggi] = useState(0);
  const gerak = t.gerak;
  const { petunjukUlang, indikatorRahinan, indikatorLibur } = usePengaturan();

  // Info gestur geser tampil sekali saat pertama buka (atau setelah "Ulang" di Pengaturan).
  const [infoGeser, setInfoGeser] = useState(false);
  useEffect(() => {
    let batal = false;
    let jeda: ReturnType<typeof setTimeout> | undefined;
    AsyncStorage.getItem('kb-hint-geser').then((v) => {
      if (batal || (v && +v >= petunjukUlang)) return;
      setInfoGeser(true);
      AsyncStorage.setItem('kb-hint-geser', String(Date.now())).catch(() => {});
      jeda = setTimeout(() => setInfoGeser(false), 3200);
    });
    return () => {
      batal = true;
      if (jeda) clearTimeout(jeda);
    };
  }, [petunjukUlang]);

  // Petunjuk "ketuk" di bawah kartu: tampil sampai ring diketuk 3 kali (muncul lagi setelah 14 hari), seperti demo.
  const [petunjuk, setPetunjuk] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KUNCI_KETUK)
      .then((v) => setPetunjuk(perluPetunjuk(v, petunjukUlang)))
      .catch(() => setPetunjuk(true));
  }, [petunjukUlang]);
  const catatKetuk = useCallback(() => {
    AsyncStorage.getItem(KUNCI_KETUK)
      .then((v) => {
        const lama = bacaKetuk(v, petunjukUlang);
        const baru = {
          n: Date.now() - lama.last > EMPAT_BELAS_HARI ? 1 : lama.n + 1,
          last: Date.now(),
        };
        setPetunjuk(baru.n < 3);
        return AsyncStorage.setItem(KUNCI_KETUK, JSON.stringify(baru));
      })
      .catch(() => {});
  }, [petunjukUlang]);

  // Kembali ke beranda dari layar lain: 3 ring diputar masuk lagi, seperti demo yang memuat ulang beranda.
  const [masukN, setMasukN] = useState(0);
  useKembaliFokus(useCallback(() => setMasukN((n) => n + 1), []));

  const h = useMemo(() => hitungHari(tanggal), [tanggal]);
  const eja = useEja();
  const wewaranEja = useMemo(() => h.wewaran.map(eja), [h, eja]);
  const sepuluh = ring === '10';

  // Bidang ring diskalakan agar muat di lebar dan tinggi layar yang benar-benar terlihat.
  // Tegak: ring di atas, kartu di bawah. Mendatar (HP dimiringkan, web lebar): ring setinggi layar di kolom kiri,
  // bilah atas, kartu rahinan dan dock di kolom kanan.
  const { mendatar, kiri, lebarRing, tepiKiri, tepiKanan } = useTataLetak();
  const lebarMaks = Math.min(width, 520);
  const sisaTinggi = tinggi - TINGGI_ATAS - RUANG_KARTU - RUANG_PENANGGAL;
  const lebar = mendatar
    ? lebarRing
    : Math.max(160, tinggi ? Math.min(lebarMaks, (sisaTinggi * BIDANG.lebar) / BIDANG.tinggi) : lebarMaks);
  const s = lebar / BIDANG.lebar;

  // Di web, klik bisa tetap terpicu setelah geser; abaikan ketukan sesaat sesudah geser.
  const terakhirGeser = useRef(0);
  // Ganti hari tanpa menggeser ring (sama dengan demo): ring tetap di tempat, hanya isinya berganti.
  const gantiHari = useCallback((d: number) => setGeser((g) => g + d), [setGeser]);

  // Geser: jari ke KIRI = hari berikutnya, jari ke KANAN = hari sebelumnya. Tidak pernah pindah ke mode bulan.
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderGrant: () => setInfoGeser(false),
        onPanResponderRelease: (_, g) => {
          terakhirGeser.current = Date.now();
          if (Math.abs(g.dx) > 40 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2) gantiHari(g.dx < 0 ? 1 : -1);
        },
        onPanResponderTerminationRequest: () => true,
      }),
    [gantiHari],
  );

  const purnama = h.sasih.purnama;
  const tilem = h.sasih.tilem;
  /** Warna angka tanggal di tengah ring (usul pemilik 11 Des, pengganti ring merah yang bergeser di HP):
   *  merah = libur nasional atau hari raya besar (Galungan, Kuningan, Nyepi, Saraswati, Pagerwesi, Siwaratri),
   *  kuning = rahinan lain (termasuk rangkaian hari raya, Purnama/Tilem), putih = hari biasa. Ikut sakelar indikator. */
  const liburNasional = indikatorLibur && h.libur.some((l) => !l.cutiBersama);
  const raya = indikatorRahinan ? tingkatHariRaya(h.rahinan) : undefined;
  const warnaTgl =
    liburNasional || raya === 'utama' ? w.minggu : indikatorRahinan && h.rahinan.length ? w.amber : undefined;

  const lebarPanggung = mendatar ? lebarRing : width;
  /** Ekawara (1) & Dasawara (10) di dalam lingkaran tengah 10 ring: nomor dalam lingkaran + nilai. */
  const waraTengah = (k: number) => {
    const c = w.label10 ?? w.kuning;
    return (
      <View style={[gaya.waraTengah, { gap: 3 * s }]} accessibilityLabel={`${NAMA_WEWARAN[k]} ${wewaranEja[k] || '–'}`}>
        <View style={[gaya.nomorTengah, { borderColor: w.kuning, width: 14 * s, height: 14 * s }]}>
          <Text style={{ color: c, fontSize: 9 * s, lineHeight: 11 * s, fontWeight: '700' }}>{k + 1}</Text>
        </View>
        <Text style={{ color: c, fontSize: 12 * s, lineHeight: 14 * s, fontWeight: '700' }} numberOfLines={1}>
          {wewaranEja[k] || '–'}
        </Text>
      </View>
    );
  };
  const panggung = (
    <View
      style={{
        width: lebarPanggung,
        height: BIDANG.tinggi * s + (mendatar ? 0 : RUANG_PENANGGAL),
        alignItems: 'center',
      }}
    >
      <View style={{ width: lebar, height: BIDANG.tinggi * s }}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (Date.now() - terakhirGeser.current <= 350) return;
            catatKetuk();
            setRing(ring === '3' ? '10' : '3');
          }}
          accessibilityRole="button"
          accessibilityHint={tr('Ketuk untuk detail wewaran, geser untuk ganti hari')}
        >
          {sepuluh ? (
            <Ring10 lebar={lebar} wewaran={wewaranEja} gerak={gerak} />
          ) : (
            <>
              <Ring3
                key={masukN}
                lebar={lebar}
                saptawara={h.wewaran[6]}
                pancawara={eja(h.wewaran[4])}
                triwara={h.wewaran[2]}
                wuku={h.wuku}
                gerak={gerak}
              >
                <Jam skala={s} gerak={gerak} />
              </Ring3>
            </>
          )}

          <View
            pointerEvents="none"
            style={[
              gaya.tengah,
              {
                left: (BIDANG.cx - 60) * s,
                top: (BIDANG.cy - 55) * s,
                width: 120 * s,
                height: 110 * s,
              },
            ]}
          >
            {sepuluh && waraTengah(9)}
            <Text style={[gaya.kecil, { fontSize: (sepuluh ? 12 : 15) * s }]}>{namaHari(hariDalamMinggu(tanggal))}</Text>
            <View>
              <Text
                style={[
                  gaya.tgl,
                  sepuluh ? { fontSize: 42 * s, lineHeight: 44 * s } : { fontSize: 58 * s, lineHeight: 62 * s },
                  warnaTgl && { color: warnaTgl },
                ]}
              >
                {tanggal.hari}
              </Text>
              {(purnama || tilem) && (
                <View
                  style={[
                    gaya.bulatBulan,
                    {
                      right: -13 * s,
                      top: 4 * s,
                      width: 12 * s,
                      height: 12 * s,
                    },
                    purnama ? gaya.purnama : gaya.tilem,
                  ]}
                />
              )}
            </View>
            <Text style={[gaya.kecil, { fontSize: (sepuluh ? 12 : 15) * s }]}>
              {namaBulanPendek(tanggal.bulan - 1)}-{String(tanggal.tahun % 100).padStart(2, '0')}
            </Text>
            {sepuluh && waraTengah(0)}
            {!sepuluh && (
              <View style={[gaya.titikBaris, { gap: 7 * s, marginTop: 3 * s }]}>
                <BarisTitik hari={h} ukuran={8 * s} jarak={7 * s} />
              </View>
            )}
          </View>
        </Pressable>
      </View>

      {/* Di 10 ring, label wewaran memenuhi bagian bawah, jadi wuku ditulis lurus tepat di bawah bidang ring.
          Penanggal/pangelong ditulis lurus di tempat yang sama (3 ring: wuku sudah melengkung di bawah ring). */}
      <View
        style={[gaya.wuku10, { top: BIDANG.tinggi * s + 2 }]}
        accessibilityLabel={sepuluh ? `Wuku ${h.wuku}, ${teksPenanggal(h.sasih)}` : teksPenanggal(h.sasih)}
      >
        <Text style={gaya.wuku10Teks}>{sepuluh ? `Wuku ${h.wuku} · ${teksPenanggal(h.sasih)}` : teksPenanggal(h.sasih)}</Text>
      </View>

      {/* Di 10 ring, panah tengah disembunyikan: tempatnya dipakai Ekawara & Dasawara (geser tetap ganti hari). */}
      {!sepuluh && (
        <>
          <Pressable
            accessibilityLabel={tr('Hari sebelumnya')}
            onPress={() => gantiHari(-1)}
            style={[gaya.panah, { left: lebarPanggung / 2 - JARAK_PANAH * s - 15, top: BIDANG.cy * s - 20 }]}
            hitSlop={8}
          >
            <IkonPanah warna={w.fg} arah="kiri" tinggi={Math.max(16, 22 * s)} />
          </Pressable>
          <Pressable
            accessibilityLabel={tr('Hari berikutnya')}
            onPress={() => gantiHari(1)}
            style={[gaya.panah, { left: lebarPanggung / 2 + JARAK_PANAH * s - 15, top: BIDANG.cy * s - 20 }]}
            hitSlop={8}
          >
            <IkonPanah warna={w.fg} arah="kanan" tinggi={Math.max(16, 22 * s)} />
          </Pressable>
        </>
      )}
      {infoGeser && (
        <View pointerEvents="none" style={[gaya.infoGeser, { top: 70 * s }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <IkonPanah warna={w.amber} arah="kiri" tinggi={12} />
              <IkonTangan warna={w.amber} />
            </View>
            <Text style={gaya.infoGeserTeks}>{tr('Geser untuk ganti hari')}</Text>
          </View>
        </View>
      )}
    </View>
  );

  const bawah = (
    <View style={gaya.bawah}>
      <KartuRahinan hari={h} geser={geser} />
      <View style={{ minHeight: SLOT_BAWAH, justifyContent: 'center' }}>
        {geser !== 0 && (
          <Pressable onPress={() => setGeser(0)} style={gaya.keHariIni} accessibilityRole="button">
            <Text style={gaya.teksHariIni}>{tr('Kembali ke hari ini')}</Text>
          </Pressable>
        )}
        {petunjuk && geser === 0 && !sepuluh && (
          <PetunjukKetuk
            onPress={() => {
              catatKetuk();
              setRing('10');
            }}
          />
        )}
      </View>
    </View>
  );

  return (
    <View
      // touchAction: browser HP tidak ikut menggeser halaman ke samping saat jari menggeser hari.
      style={[gaya.akar, { paddingTop: atas }, Platform.OS === 'web' && ({ touchAction: 'pan-y' } as object)]}
      onLayout={(e: LayoutChangeEvent) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      {mendatar ? (
        <View style={gaya.baris}>
          <View style={[gaya.kolomRing, { width: kiri, paddingBottom: RUANG_WUKU, paddingLeft: tepiKiri - 8 }]}>{panggung}</View>
          <View style={[gaya.kolomKanan, { paddingBottom: TINGGI_DOCK_MENDATAR + bawahAman, paddingRight: tepiKanan - 8 }]}>
            <BilahAtas />
            {bawah}
          </View>
        </View>
      ) : (
        <>
          <BilahAtas />
          {panggung}
          {bawah}
        </>
      )}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    tengah: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    bulan: { color: w.fg, lineHeight: undefined },
    waraTengah: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    nomorTengah: { borderWidth: 1.2, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
    // Hari & bulan-tahun di tengah ring: kecil dan samar, angka tanggal tetap paling menonjol.
    kecil: { color: w.fg2, opacity: 0.85 },
    tgl: {
      color: w.fg,
      fontWeight: '700',
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    bulatBulan: { position: 'absolute', borderRadius: 99 },
    purnama: {
      backgroundColor: w.purnama,
      shadowColor: '#fff',
      shadowOpacity: 0.55,
      shadowRadius: 4,
    },
    tilem: {
      backgroundColor: w.tilem,
      shadowColor: w.tilem,
      shadowOpacity: 0.55,
      shadowRadius: 4,
    },
    titikBaris: {
      flexDirection: 'row',
      justifyContent: 'center',
      position: 'absolute',
      bottom: -6,
    },
    panah: {
      position: 'absolute',
      width: 30,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.55,
    },
    infoGeser: {
      position: 'absolute',
      alignSelf: 'center',
      backgroundColor: 'rgba(28,28,30,0.92)',
      borderRadius: 99,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: w.garis3,
    },
    infoGeserTeks: { color: '#F2F2F2', fontSize: t.fs(13) },
    wuku10: {
      position: 'absolute',
      alignSelf: 'center',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 99,
      borderWidth: 1,
      borderColor: w.garis3,
    },
    wuku10Teks: { color: w.fg, fontSize: t.fs(13) },
    bawah: { flex: 1, justifyContent: 'center', gap: 10 },
    baris: { flex: 1, flexDirection: 'row' },
    kolomRing: { justifyContent: 'center', alignItems: 'center' },
    kolomKanan: { flex: 1, paddingRight: 8 },
    keHariIni: {
      alignSelf: 'center',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 99,
      backgroundColor: w.amber,
    },
    teksHariIni: { color: w.gelapTeks, fontSize: t.fs(13), fontWeight: '600' },
  });
};
