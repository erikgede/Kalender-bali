import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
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
import { PopoutTanggal } from '@/komponen/PopoutTanggal';
import { hariDalamMinggu, hitungHari, teksPenanggal, tingkatHariRaya } from '@/mesin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKembaliFokus } from '@/gerak-layar';
import { useKalender } from '@/state/kalender';
import { GerakPutar } from '@/komponen/GerakPutar';
import { RUANG_WUKU, TINGGI_DOCK_MENDATAR, useTataLetak } from '@/tata-letak';
import { useEja, usePengaturan } from '@/state/pengaturan';
import { BIDANG, useGaya, useTema, type Tema } from '@/tema';
import { namaBulan, namaHari, tr } from '@/bahasa';

/** Tinggi kartu rahinan (petunjuk penggunaan kini ada di gelembung di atas ring, bukan di bawah kartu). */
const RUANG_KARTU = 120;
/** Slot tetap untuk label penanggal/wuku di bawah bidang ring (tegak), supaya tidak tertutup kartu rahinan. */
const RUANG_PENANGGAL = 34;
/** Lama tiap petunjuk di gelembung: 2 petunjuk bergantian 1,5 dtk (total 3 dtk); kalau hanya 1, tampil 3 dtk. */
const LAMA_PETUNJUK = 1500;
/** Panah ‹ › di dalam lingkaran tengah, tepat di samping angka tanggal (usulan pemilik 8 Des). */
/** Isi tengah ring (hari, tanggal, bulan-tahun, titik, panah) diperbesar sebanding ring yang ditipiskan (15 Des):
 *  tepi dalam ring r69 -> r98, isi tengah x1,36. 16 Des: sempat x1,18 karena di iPhone teks ikut ukuran huruf sistem;
 *  setelah allowFontScaling={false} kembali x1,36 (pilihan "Sedang" pemilik) dengan nama bulan lengkap. */
const F = 1.36;
/** Pusat panah dari pusat ring (satuan bidang). 16 Des: 70,7 -> 86 (iPhone: mepet angka), lalu 80 dan panah
 *  lebih besar (tinggi 30 x F) atas permintaan pemilik setelah teks tengah memakai ukuran "Sedang" (F 1,36). */
const JARAK_PANAH = 80;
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

/** Muncul pudar 0,2 dtk ease-out (tombol "Kembali ke hari ini"). */
function Pudar({ gerak, children }: { gerak: boolean; children: ReactNode }) {
  const v = useRef(new Animated.Value(gerak ? 0 : 1)).current;
  useEffect(() => {
    if (gerak) Animated.timing(v, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [gerak, v]);
  return <Animated.View style={{ opacity: v, flexShrink: 0 }}>{children}</Animated.View>;
}

/** Tangan yang mengetuk-ngetuk, untuk petunjuk "Ketuk untuk detail wewaran" di gelembung petunjuk. */
function TanganKetuk({ warna }: { warna: string }) {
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
  const skala = tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.84] });
  const turun = tekan.interpolate({ inputRange: [0, 1], outputRange: [0, 2] });
  return (
    <Animated.View style={{ transform: [{ translateY: turun }, { scale: skala }] }}>
      <IkonTangan warna={warna} />
    </Animated.View>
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

  // Semua petunjuk penggunaan digabung di satu gelembung di atas ring (posisi "Geser untuk ganti hari", pilihan
  // pemilik 12 Des). Gelembung tampil sebentar tiap beranda dibuka, lalu hilang sendiri atau saat menggeser.
  // tahap 0 = petunjuk pertama, 1 = petunjuk kedua, 2 = gelembung hilang.
  const [tahap, setTahap] = useState(0);
  useEffect(() => {
    setTahap(0);
    const j1 = setTimeout(() => setTahap((x) => Math.max(x, 1)), LAMA_PETUNJUK);
    const j2 = setTimeout(() => {
      setTahap(2);
      setInfoGeser(false);
    }, LAMA_PETUNJUK * 2);
    return () => {
      clearTimeout(j1);
      clearTimeout(j2);
    };
  }, [masukN, petunjukUlang]);

  const h = useMemo(() => hitungHari(tanggal), [tanggal]);
  // Bulan ditulis lengkap ("September 2027"): ukuran huruf dikecilkan menurut panjang teks supaya muat lebar 150
  // (sama di web, Android, iOS; adjustsFontSizeToFit tidak jalan di web).
  const ukuranBulan = Math.min(15 * F, 150 / ((namaBulan(tanggal.bulan - 1).length + 5) * 0.66));
  const eja = useEja();
  const wewaranEja = useMemo(() => h.wewaran.map(eja), [h, eja]);
  // Mode bubble dihapus (keputusan pemilik 18 Des): ketuk ring = pop-out detail ala kalender cetak, seperti mode bulan.
  const sepuluh = false;
  void ring;
  const [popout, setPopout] = useState(false);
  // Kembali ke hari ini dengan halus (pemilik 18 Des): ring meredup 0,14 dtk, tanggal berganti, lalu terang lagi 0,26 dtk.
  // Kembali ke hari ini (pemilik 18 Des): tanpa kedip; tanggal dihitung mundur/maju sampai hari ini,
  // cepat di awal lalu melambat. Durasi TETAP 0,6 dtk berapa pun jaraknya (pemilik 18 Des), maks 12 langkah
  // agar ring tidak berat digambar ulang; jarak pendek = langkah lebih sedikit tapi tetap 0,6 dtk.
  const hitungMundur = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (hitungMundur.current) clearTimeout(hitungMundur.current);
  }, []);
  const keHariIniHalus = () => {
    if (hitungMundur.current) clearTimeout(hitungMundur.current);
    const g0 = geser;
    if (!gerak || Math.abs(g0) <= 1) return setGeser(0);
    const langkah = Math.min(12, Math.abs(g0));
    const lama = 600;
    let i = 0;
    const maju = () => {
      i++;
      const p = i / langkah;
      const e = 1 - Math.pow(1 - p, 3);
      setGeser(i >= langkah ? 0 : Math.round(g0 * (1 - e)));
      if (i < langkah) hitungMundur.current = setTimeout(maju, lama / langkah);
      else hitungMundur.current = null;
    };
    maju();
  };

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
        onPanResponderGrant: () => {
          setInfoGeser(false);
          setTahap(2);
        },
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
  const daftarPetunjuk = [infoGeser && 'geser', petunjuk && geser === 0 && !sepuluh && 'ketuk'].filter(Boolean);
  const petunjukTampil =
    tahap >= 2 ? undefined : daftarPetunjuk.length > 1 ? daftarPetunjuk[tahap] : daftarPetunjuk[0];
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
            setPopout(true);
          }}
          accessibilityRole="button"
          accessibilityHint={tr('Ketuk untuk detail wewaran, geser untuk ganti hari')}
        >
          {sepuluh ? null : (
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
                left: (BIDANG.cx - 60 * F) * s,
                top: (BIDANG.cy - 62 * F) * s,
                width: 120 * F * s,
                height: 124 * F * s,
              },
            ]}
          >
            {/* Penyeimbang setinggi baris titik di bawah, supaya angka tanggal tetap tepat di pusat ring. */}
            <View style={{ height: 11 * F * s }} />
            <Text allowFontScaling={false} style={[gaya.kecil, { fontSize: 15 * F * s, lineHeight: 18 * F * s }]}>
              {namaHari(hariDalamMinggu(tanggal))}
            </Text>
            <View>
              <Text
                allowFontScaling={false}
                style={[
                  gaya.tgl,
                  { fontSize: 58 * F * s, lineHeight: 62 * F * s },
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
                      right: -13 * F * s,
                      top: 4 * F * s,
                      width: 12 * F * s,
                      height: 12 * F * s,
                    },
                    purnama ? gaya.purnama : gaya.tilem,
                  ]}
                />
              )}
            </View>
            {/* Nama bulan lengkap (16 Des, permintaan pemilik). Baris ini boleh lebih lebar dari kotak tengah karena ring
                di ketinggian ini masih lega; di HP huruf dikecilkan otomatis bila tetap tidak muat. */}
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={[
                gaya.kecil,
                { fontSize: ukuranBulan * s, lineHeight: 18 * F * s, width: 150 * s, textAlign: 'center' },
              ]}
            >
              {namaBulan(tanggal.bulan - 1)} {tanggal.tahun}
            </Text>
            {/* Titik rahinan/libur tampil di 3 DAN 10 ring (dulu disembunyikan di 10 ring saat kotak Ekawara/Dasawara
                masih di tengah; kotak itu sudah pindah ke sekeliling ring). */}
            {/* 16 Des: baris titik ikut alur (bukan absolute di dasar kotak) dan tinggi baris teks dipatok, karena di
                iPhone teks lebih tinggi daripada di web sehingga titik dulu menimpa "2026". Tinggi tetap 13 walau tanpa titik. */}
            <View style={[gaya.titikBaris, { gap: 7 * F * s, height: 11 * F * s, paddingTop: 3 * F * s }]}>
              <BarisTitik hari={h} ukuran={8 * F * s} jarak={7 * F * s} />
            </View>
          </View>
        </Pressable>
      </View>

      {/* Di 10 ring, label wewaran memenuhi bagian bawah, jadi wuku ditulis lurus tepat di bawah bidang ring.
          Penanggal/pangelong ditulis lurus di tempat yang sama (3 ring: wuku sudah melengkung di bawah ring). */}
      {/* Baris penanggal: saat melihat hari lain, label bergeser ke kiri dan tombol "Kembali ke hari ini" di kanannya
          (usul pemilik 12 Des), jadi kartu rahinan tidak ikut bergeser. */}
      <View style={[gaya.barisPenanggal, { top: (sepuluh ? BIDANG.tinggi : BIDANG.tinggi - 10) * s + 4, maxWidth: lebarPanggung - 16 }]}>
        {/* Mode bubble: sasih, penanggal, wuku & Saka sudah ada di bulatan, jadi baris ini kosong (tombol kembali tetap). */}
        {!sepuluh && (
        <View
          style={gaya.wuku10}
          accessibilityLabel={`${teksPenanggal(h.sasih)}, Saka ${h.sasih.tahunSaka}`}
        >
          {/* 16 Des: di iPhone dengan huruf sistem besar, teks ini terpotong ("Penang...") saat tombol "Kembali ke hari ini"
              tampil. Pertumbuhan huruf dibatasi x1,3 dan di HP dikecilkan otomatis sampai muat. */}
          <Text
            style={gaya.wuku10Teks}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            maxFontSizeMultiplier={1.3}
          >
            {`${teksPenanggal(h.sasih)} · Saka ${h.sasih.tahunSaka}`}
          </Text>
        </View>
        )}
        {geser !== 0 && (
          <Pudar gerak={gerak}>
            <Pressable onPress={keHariIniHalus} style={gaya.keHariIni} accessibilityRole="button" accessibilityLabel={tr('Kembali ke hari ini')}>
              <Text style={gaya.teksHariIni} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {tr('Hari ini')}
              </Text>
            </Pressable>
          </Pudar>
        )}
      </View>

      {/* Panah ‹ › tampil di 3 ring dan 10 ring (keputusan pemilik 15 Des): tengah kedua mode identik. */}
      <>
          <Pressable
            accessibilityLabel={tr('Hari sebelumnya')}
            onPress={() => gantiHari(-1)}
            style={[gaya.panah, { left: lebarPanggung / 2 - JARAK_PANAH * s - 18, top: BIDANG.cy * s - 28 }]}
            hitSlop={8}
          >
            <IkonPanah warna={w.fg} arah="kiri" tinggi={Math.max(20, 30 * F * s)} />
          </Pressable>
          <Pressable
            accessibilityLabel={tr('Hari berikutnya')}
            onPress={() => gantiHari(1)}
            style={[gaya.panah, { left: lebarPanggung / 2 + JARAK_PANAH * s - 18, top: BIDANG.cy * s - 28 }]}
            hitSlop={8}
          >
            <IkonPanah warna={w.fg} arah="kanan" tinggi={Math.max(20, 30 * F * s)} />
          </Pressable>
      </>
      {petunjukTampil && (
        <View pointerEvents="none" style={[gaya.infoGeser, { top: 70 * s }]}>
          {petunjukTampil === 'geser' && (
            <View style={gaya.barisPetunjuk}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <IkonPanah warna={w.amber} arah="kiri" tinggi={12} />
                <IkonTangan warna={w.amber} />
              </View>
              <Text style={gaya.infoGeserTeks}>{tr('Geser untuk ganti hari')}</Text>
            </View>
          )}
          {petunjukTampil === 'ketuk' && (
            <View style={gaya.barisPetunjuk}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <View style={{ width: 6 }} />
                <TanganKetuk warna={w.amber} />
              </View>
              <Text style={gaya.infoGeserTeks}>{tr('Ketuk untuk detail wewaran')}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  const bawah = (
    <View style={gaya.bawah}>
      <KartuRahinan hari={h} geser={geser} />
    </View>
  );

  return (
    <View
      // touchAction: browser HP tidak ikut menggeser halaman ke samping saat jari menggeser hari.
      style={[gaya.akar, { paddingTop: atas }, Platform.OS === 'web' && ({ touchAction: 'pan-y' } as object)]}
      onLayout={(e: LayoutChangeEvent) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      {/* Pohon elemen sama untuk tegak & mendatar (hanya gaya yang berubah), jadi ring, jam dan kartu tidak dibuat
          ulang saat HP diputar: tidak ada animasi masuk yang terulang dan transisinya halus. Mendatar: ring di kolom
          kiri (melayang setinggi layar), bilah atas dan kartu rahinan di kolom kanan. */}
      <View
        style={[
          gaya.isi,
          mendatar && { marginLeft: kiri, paddingBottom: TINGGI_DOCK_MENDATAR + bawahAman, paddingRight: tepiKanan - 8 },
        ]}
      >
        <GerakPutar mendatar={mendatar}>
          <BilahAtas />
        </GerakPutar>
        <View
          style={
            mendatar
              ? [gaya.kolomRing, { left: -kiri, width: kiri, paddingBottom: RUANG_WUKU, paddingLeft: tepiKiri - 8 }]
              : undefined
          }
        >
          {/* Saat diputar, ring meluncur & berubah ukuran dengan mulus dari tempat lama ke tempat baru. */}
          <GerakPutar mendatar={mendatar} skala ukuran={lebar} pusatY={BIDANG.cy * s}>
            {panggung}
          </GerakPutar>
        </View>
        {/* Pop-out detail hari: menutupi bilah atas & ring (redup), kartu rahinan di bawah tetap di atasnya.
            ✕ atau ketuk di mana saja = kembali ke 3 ring; geser kiri/kanan = hari lain. */}
        {popout && (
          <>
            <Pressable
              style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.62)' }, mendatar && { left: -kiri }]}
              onPress={() => setPopout(false)}
              accessibilityLabel={tr('Tutup')}
              accessibilityRole="button"
            />
            <View
              pointerEvents="box-none"
              style={[
                { position: 'absolute', left: 14, right: 14, top: TINGGI_ATAS + 8 },
                mendatar && { left: tepiKiri - kiri, width: kiri - tepiKiri - 8, top: 12, bottom: 12, justifyContent: 'center' },
              ]}
            >
              <PopoutTanggal hari={h} tutup={() => setPopout(false)} gantiHari={gantiHari} />
            </View>
          </>
        )}
        <GerakPutar mendatar={mendatar} style={gaya.isi}>
          {bawah}
        </GerakPutar>
      </View>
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
    // Hari & bulan-tahun di tengah ring: kecil dan samar, angka tanggal tetap paling menonjol.
    kecil: { color: w.fg2, opacity: 0.85 },
    tgl: {
      color: w.fg,
      fontWeight: '700',
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    bulatBulan: { position: 'absolute', borderRadius: 99 },
    // Tanpa garis & cahaya (pemilik 18 Des): Purnama putih bersih, Tilem merah polos.
    purnama: { backgroundColor: w.purnama },
    tilem: { backgroundColor: w.tilem },
    titikBaris: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    panah: {
      position: 'absolute',
      width: 36,
      height: 56,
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
    infoGeserTeks: { color: '#F5F1E8', fontSize: t.fs(13) },
    barisPetunjuk: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 24 },
    barisPenanggal: {
      position: 'absolute',
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    wuku10: {
      flexShrink: 1,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 99,
      borderWidth: 1,
      borderColor: w.garis3,
    },
    wuku10Teks: { color: w.fg, fontSize: t.fs(13) },
    bawah: { flex: 1, justifyContent: 'center', gap: 10 },
    isi: { flex: 1 },
    kolomRing: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
    keHariIni: {
      flexShrink: 0,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 99,
      backgroundColor: w.kuning,
    },
    teksHariIni: { color: w.gelapTeks, fontSize: t.fs(13), fontWeight: '600' },
  });
};
