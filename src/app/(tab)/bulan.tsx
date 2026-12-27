import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { FlatList, PanResponder, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IkonGaris, PATH } from '@/komponen/Ikon';
import { PemilihBulan, RollerTahun, TAHUN_MAX, TAHUN_MIN } from '@/komponen/PemilihBulan';
import {
  dariNomorHari,
  hariDalamMinggu,
  hitungHari,
  jumlahHariBulan,
  nomorHari,
  samaTanggal,
  type HariBali,
  type Tanggal,
} from '@/mesin';
import { BilahAtas, TINGGI_ATAS } from '@/komponen/BilahAtas';
import { aksiBola, catatDicoba, useSasaranBola } from '@/komponen/BolaPeraga';
import { BarisTitik } from '@/komponen/BarisTitik';
import { getarHari, useGetar } from '@/getar';
import { KartuRahinan } from '@/komponen/KartuRahinan';
import { PopoutTanggal } from '@/komponen/PopoutTanggal';
import { Simbol } from '@/komponen/Simbol';
import { useKalender } from '@/state/kalender';
import { TINGGI_DOCK_MENDATAR, useTataLetak } from '@/tata-letak';
import { useEja, usePengaturan } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';
import { bahasaAktif, namaBulan, namaHariPendek, tr } from '@/bahasa';

/**
 * Mode bulan (redesain 18 Des, mockup disetujui pemilik):
 * - grid hanya nama hari + tanggal (titik rahinan/libur, bulatan Purnama/Tilem di pojok kanan atas angka);
 * - ganti bulan = gulir naik/turun menyambung, baris nama hari diam, tanggal bulan lain redup, berhenti di awal bulan;
 * - area tanggal selalu 6 minggu; baris yang seluruhnya milik bulan berikutnya hanya ruang kosong saat diam;
 * - hitung mundur 2 hari raya besar terdekat (ketuk = buka tanggalnya);
 * - geser kiri/kanan = tanggal terpilih pindah sehari (arah sama dengan ring), tanpa pop-out;
 * - ketuk tanggal = pop-out ala kalender cetak + kartu rahinan yang sama dengan beranda di bawahnya.
 */
type Bulan = { tahun: number; bulan: number };

/** Baris pertama: minggu yang memuat 1 Januari 1950 (dimulai Minggu). */
const AWAL = nomorHari({ tahun: TAHUN_MIN, bulan: 1, hari: 1 }) - hariDalamMinggu({ tahun: TAHUN_MIN, bulan: 1, hari: 1 });
const AKHIR = nomorHari({ tahun: TAHUN_MAX, bulan: 12, hari: 31 });
const JUMLAH_BARIS = Math.ceil((AKHIR - AWAL + 1) / 7);
const DATA = Array.from({ length: JUMLAH_BARIS }, (_, i) => i);
const barisBulan = (b: Bulan) => Math.floor((nomorHari({ ...b, hari: 1 }) - AWAL) / 7);
const BARIS_AWAL_BULAN: number[] = [];
for (let th = TAHUN_MIN; th <= TAHUN_MAX; th++) for (let m = 1; m <= 12; m++) BARIS_AWAL_BULAN.push(barisBulan({ tahun: th, bulan: m }));
/** Bulan yang "menguasai" baris r di atas layar: Sabtu dua baris di bawahnya pasti di bulan itu. */
const bulanDiBaris = (r: number): Bulan => {
  const t = dariNomorHari(AWAL + (r + 2) * 7 + 6);
  return { tahun: t.tahun, bulan: t.bulan };
};
const awalBulanTerdekat = (r: number) => {
  let lo = 0;
  let hi = BARIS_AWAL_BULAN.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (BARIS_AWAL_BULAN[mid] < r) lo = mid + 1;
    else hi = mid;
  }
  const a = BARIS_AWAL_BULAN[Math.max(0, lo - 1)];
  const b = BARIS_AWAL_BULAN[lo];
  return Math.abs(a - r) <= Math.abs(b - r) ? a : b;
};

export default function HalamanBulan() {
  const { hariIni, tanggal, setGeser, setTutupPopout } = useKalender();
  const { top: atas, bottom: bawahAman } = useSafeAreaInsets();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const { indikatorRahinan, indikatorLibur } = usePengaturan();
  const { width: lebarLayar } = useWindowDimensions();
  const { mendatar, kiri, tepiKiri, tepiKanan } = useTataLetak();
  const [bulan, setBulan] = useState<Bulan>({ tahun: tanggal.tahun, bulan: tanggal.bulan });
  const bulanRef = useRef(bulan);
  bulanRef.current = bulan;
  const [pilih, setPilih] = useState<Tanggal>(tanggal);
  const [popout, setPopout] = useState(false);
  // Dock (di luar layar ini) ikut redup selama pop-out terbuka; ketuk dock = tutup pop-out.
  useEffect(() => {
    if (!popout) return;
    setTutupPopout(() => setPopout(false));
    return () => setTutupPopout(null);
  }, [popout, setTutupPopout]);
  const [pemilih, setPemilih] = useState<'bulan' | 'tahun' | null>(null);
  const [gulir, setGulir] = useState(false);
  const [tinggi, setTinggi] = useState(0);
  const daftar = useRef<FlatList<number>>(null);

  // Ukuran: 6 baris selalu terlihat. Tegak = sisa tinggi setelah bilah atas, judul, hitung mundur & keterangan.
  const lebarGrid = mendatar ? kiri - tepiKiri - 8 : Math.min(lebarLayar, 640) - 24;
  const lebarSel = lebarGrid / 7;
  const tKepalaHari = 28;
  const tBaris = Math.round(
    !tinggi
      ? 56
      : mendatar
        ? Math.max(30, Math.min((tinggi - 24 - tKepalaHari) / 6, lebarSel * 0.9))
        : Math.max(40, Math.min((tinggi - TINGGI_ATAS - 66 - tKepalaHari - 140) / 6, 72)),
  );
  const offsets = useMemo(() => BARIS_AWAL_BULAN.map((r) => r * tBaris), [tBaris]);

  // Gulir oleh app (lompat bulan) tidak dihitung sebagai gulir pengguna: baris ke-6 tetap kosong, tanpa kedip.
  const otomatis = useRef(true);
  useEffect(() => {
    // Gulir awal (initialScrollIndex) juga oleh app.
    const j = setTimeout(() => (otomatis.current = false), 500);
    return () => clearTimeout(j);
  }, []);
  // Posisi gulir terakhir; dipakai gulir halus buatan sendiri (animasi bawaan terlalu cepat & beda tiap platform).
  const yRef = useRef(0);
  const jedaDiam = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animasiGulir = useRef<number | null>(null);
  const lompat = useCallback(
    (b: Bulan, animasi = false) => {
      setBulan(b);
      otomatis.current = true;
      // Bug 18 Des (rekaman pemilik): penanda "gulir berhenti" dari gulir jari sebelumnya bisa menyala di tengah
      // lompatan dan menimpa judul ke bulan lama -> baris bulan ini tersembunyi (kosong). Batalkan dulu.
      if (jedaDiam.current) {
        clearTimeout(jedaDiam.current);
        jedaDiam.current = null;
      }
      setGulir(false);
      if (animasiGulir.current !== null) {
        cancelAnimationFrame(animasiGulir.current);
        clearTimeout(animasiGulir.current);
      }
      const tujuan = barisBulan(b) * tBaris;
      const dari = yRef.current;
      if (!animasi || Math.abs(tujuan - dari) < 1) {
        daftar.current?.scrollToOffset({ offset: tujuan, animated: false });
        setTimeout(() => (otomatis.current = false), 80);
        return;
      }
      // HP (iOS/Android): gulir per frame dari JS membuat FlatList tidak sempat merender baris -> kalender kosong
      // 1,5-2 dtk (rekaman pemilik 18 Des). Di HP pakai gulir animasi bawaan (native, baris ikut dirender);
      // jarak jauh: lompat dulu ke ~1 bulan sebelum tujuan, tunggu baris dirender, lalu meluncur.
      if (Platform.OS !== 'web') {
        const dekat = 5 * tBaris;
        const meluncur = () => {
          daftar.current?.scrollToOffset({ offset: tujuan, animated: true });
          animasiGulir.current = setTimeout(() => {
            animasiGulir.current = null;
            // Pastikan tepat di tujuan dan judul = bulan tujuan (gulir momentum jari bisa menggeser).
            daftar.current?.scrollToOffset({ offset: tujuan, animated: false });
            setBulan(b);
            otomatis.current = false;
          }, 600) as unknown as number;
        };
        if (Math.abs(tujuan - dari) > dekat) {
          daftar.current?.scrollToOffset({ offset: tujuan - Math.sign(tujuan - dari) * dekat, animated: false });
          animasiGulir.current = setTimeout(meluncur, 90) as unknown as number;
        } else meluncur();
        return;
      }
      // Gulir halus (pemilik 18 Des): 0,45-0,9 dtk sesuai jarak, perlambatan ease-in-out. Jarak jauh (> 2 bulan)
      // dipendekkan: lompat dulu ke ~2 bulan sebelum tujuan, beri FlatList waktu merender baris di sana, baru
      // meluncur. (Bug 18 Des: dulu meluncur 12 bulan melewati baris yang belum dirender -> layar kosong dan
      // tombol Hari ini harus diketuk dua kali.)
      const maks = 9 * tBaris;
      const jauh = Math.abs(tujuan - dari) > maks;
      const awal = jauh ? tujuan - Math.sign(tujuan - dari) * maks : dari;
      const lama = Math.min(900, 450 + Math.abs(tujuan - awal) / 6);
      let t0 = 0;
      const langkah = () => {
        if (!t0) t0 = Date.now();
        const p = Math.min(1, (Date.now() - t0) / lama);
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        daftar.current?.scrollToOffset({ offset: awal + (tujuan - awal) * e, animated: false });
        if (p < 1) animasiGulir.current = requestAnimationFrame(langkah);
        else {
          animasiGulir.current = null;
          // Pastikan berhenti tepat di tujuan (gulir momentum jari yang masih berjalan bisa menggeser).
          setTimeout(() => {
            daftar.current?.scrollToOffset({ offset: tujuan, animated: false });
            otomatis.current = false;
          }, 80);
        }
      };
      if (jauh) {
        daftar.current?.scrollToOffset({ offset: awal, animated: false });
        animasiGulir.current = requestAnimationFrame(() => {
          animasiGulir.current = requestAnimationFrame(() => {
            animasiGulir.current = setTimeout(() => {
              animasiGulir.current = requestAnimationFrame(langkah);
            }, 60) as unknown as number;
          });
        });
        return;
      }
      animasiGulir.current = requestAnimationFrame(langkah);
    },
    [tBaris],
  );
  // Kembali ke tab bulan (mis. dari ring yang tanggalnya diganti): selalu buka bulan tanggal yang sedang dilihat.
  // Saat tersembunyi, gulir di web tidak berlaku, jadi disamakan lagi tiap layar ini tampil.
  const tanggalRef = useRef(tanggal);
  tanggalRef.current = tanggal;
  useFocusEffect(
    useCallback(() => {
      const tg = tanggalRef.current;
      const j = setTimeout(() => lompat({ tahun: tg.tahun, bulan: tg.bulan }), 0);
      return () => clearTimeout(j);
    }, [lompat]),
  );
  // Tinggi baris berubah (putar HP, papan ketik): pertahankan bulan yang sedang dilihat.
  useEffect(() => {
    daftar.current?.scrollToOffset({ offset: barisBulan(bulanRef.current) * tBaris, animated: false });
  }, [tBaris]);

  // Tanggal ring berubah (geser/panah di beranda, atau geser di pop-out): mode bulan ikut ke bulan tanggal itu.
  useEffect(() => {
    setPilih((p) => (samaTanggal(p, tanggal) ? p : tanggal));
    const b = bulanRef.current;
    if (b.tahun !== tanggal.tahun || b.bulan !== tanggal.bulan) lompat({ tahun: tanggal.tahun, bulan: tanggal.bulan });
  }, [tanggal, lompat]);

  // Tanggal terpilih ikut jadi tanggal ring, supaya tab Kalender ke mode ring membuka tanggal yang sama.
  // Hanya saat PILIHAN berubah, bukan saat hari ini berganti (tengah malam): dulu dua efek saling membalik geser
  // 0 <-> -1 tanpa henti sehingga tanggal berkedip (laporan pemilik 18 Des, PR 92).
  const hariIniRef = useRef(hariIni);
  hariIniRef.current = hariIni;
  useEffect(() => {
    setGeser(nomorHari(pilih) - nomorHari(hariIniRef.current));
  }, [pilih, setGeser]);

  // Gulir: judul ikut bulan yang dominan; setelah diam, berhenti pas di awal bulan terdekat (web tidak punya snap).
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    yRef.current = y;
    if (otomatis.current) return; // gulir oleh app: judul sudah diatur lompat()
    if (Date.now() - sentuhGrid.current < 3000) catatDicoba('bulan');
    const r = Math.round(y / tBaris);
    const b = bulanDiBaris(r);
    if (b.tahun !== bulanRef.current.tahun || b.bulan !== bulanRef.current.bulan) setBulan(b);
    if (!gulir && !otomatis.current) setGulir(true);
    if (jedaDiam.current) clearTimeout(jedaDiam.current);
    jedaDiam.current = setTimeout(() => {
      jedaDiam.current = null;
      if (otomatis.current) return; // lompatan app sedang berjalan: jangan timpa judul/posisi
      const tujuan = awalBulanTerdekat(y / tBaris);
      setBulan(bulanDiBaris(tujuan));
      setGulir(false);
      if (Math.abs(tujuan * tBaris - y) > 1) daftar.current?.scrollToOffset({ offset: tujuan * tBaris, animated: true });
    }, 160);
  };
  useEffect(() => () => void (jedaDiam.current && clearTimeout(jedaDiam.current)), []);

  // Bola peraga (pemilik 20 Des): bola menggeser naik (bulan berikutnya) lalu turun (kembali ke bulan semula).
  const sasaranGrid = useSasaranBola('grid');
  // Gulir awal (initialScrollIndex) & gulir oleh app bukan gerakan pengguna: catat hanya setelah grid disentuh.
  const sentuhGrid = useRef(0);
  const awalBola = useRef<typeof bulan | null>(null);
  aksiBola.gantiBulan = (d) => {
    if (d === 0) {
      if (awalBola.current) lompat(awalBola.current, true);
      awalBola.current = null;
      return;
    }
    const b = bulanRef.current;
    awalBola.current = { tahun: b.tahun, bulan: b.bulan };
    lompat(b.bulan === 12 ? { tahun: b.tahun + 1, bulan: 1 } : { tahun: b.tahun, bulan: b.bulan + 1 }, true);
  };

  const buka = useCallback((tg: Tanggal) => {
    setPilih(tg);
    setPopout(true);
  }, []);
  const gantiHariPopout = (d: number) => setPilih((p) => dariNomorHari(nomorHari(p) + d));

  // Geser mendatar di grid (pemilik 20 Des, arah sama dengan mode ring): jari ke KIRI = hari berikutnya,
  // ke KANAN = hari sebelumnya. Tanpa pop-out: hanya lingkaran penanda tanggal terpilih yang pindah, "tik" getar,
  // dan kalender ikut bergulir bila tanggal baru di bulan lain. Gulir naik/turun (ganti bulan) tetap.
  const pilihRef = useRef(pilih);
  pilihRef.current = pilih;
  const getar = useGetar();
  const geserHari = useCallback(
    (d: number) => {
      const n = nomorHari(pilihRef.current) + d;
      if (n < nomorHari({ tahun: TAHUN_MIN, bulan: 1, hari: 1 }) || n > AKHIR) return;
      const tg = dariNomorHari(n);
      setPilih(tg);
      getar(getarHari(tg.hari, n === nomorHari(hariIniRef.current)));
      const b = bulanRef.current;
      if (b.tahun !== tg.tahun || b.bulan !== tg.bulan) lompat({ tahun: tg.tahun, bulan: tg.bulan }, true);
    },
    [lompat, getar],
  );
  const panGrid = useMemo(() => {
    const mendatarGeser = (g: { dx: number; dy: number }) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2;
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => mendatarGeser(g),
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > 40 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2) geserHari(g.dx < 0 ? 1 : -1);
      },
      onPanResponderTerminationRequest: () => true,
    });
  }, [geserHari]);
  const hp = hitungHari(pilih);

  // Hitung mundur 2 hari raya besar terdekat dari hari ini (nama berbeda), maks. 400 hari ke depan.
  const hariRaya = useMemo(() => {
    const n0 = nomorHari(hariIni);
    const hasil: { nama: string; tg: Tanggal; n: number }[] = [];
    for (let d = 1; d <= 400 && hasil.length < 2; d++) {
      const h = hitungHari(dariNomorHari(n0 + d));
      for (const r of h.rahinan)
        if (r.jenis === 'hari-raya' && !hasil.some((x) => x.nama === r.nama) && hasil.length < 2)
          hasil.push({ nama: r.nama, tg: h.tanggal, n: d });
    }
    return hasil;
  }, [hariIni]);

  const awalBulan = hitungHari({ ...bulan, hari: 1 }).sasih;
  const akhirBulan = hitungHari({ ...bulan, hari: jumlahHariBulan(bulan.tahun, bulan.bulan) }).sasih;
  const bulanIni = bulan.tahun === hariIni.tahun && bulan.bulan === hariIni.bulan;

  // Simbol ↩ di dock (pemilik 20 Des): menyala bila melihat bulan lain ATAU tanggal lain dipilih.
  const tombolHariIni = {
    lain: !bulanIni || !samaTanggal(pilih, hariIni),
    kembali: () => {
      setPilih(hariIni);
      lompat({ tahun: hariIni.tahun, bulan: hariIni.bulan }, true);
    },
  };

  const kepala = (
    <View style={[gaya.kepala, mendatar && { paddingHorizontal: 8 }]}>
      <View style={{ flex: 1 }}>
        <View style={gaya.judulBaris} accessibilityRole="header">
          <Pressable onPress={() => setPemilih('bulan')} accessibilityLabel={tr('Pilih bulan')} accessibilityRole="button">
            <Text style={[gaya.judul, mendatar && gaya.judulMendatar]}>{namaBulan(bulan.bulan - 1)}</Text>
          </Pressable>
          <Pressable onPress={() => setPemilih('tahun')} accessibilityLabel={tr('Pilih tahun')} accessibilityRole="button" style={gaya.tahunTombol}>
            <Text style={[gaya.judul, mendatar && gaya.judulMendatar]}>{bulan.tahun}</Text>
            <IkonGaris d="M4 8l8 8 8-8" warna={w.aksenTeks} ukuran={13} />
          </Pressable>
        </View>
        <Text style={gaya.sub} numberOfLines={1}>
          Saka {awalBulan.tahunSaka} · Sasih {awalBulan.sasih}
          {akhirBulan.sasih !== awalBulan.sasih ? ` – ${akhirBulan.sasih}` : ''}
        </Text>
      </View>
    </View>
  );

  const kepalaHari = (
    <View style={[gaya.kepalaHari, { height: tKepalaHari, width: lebarGrid }]}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Text key={i} style={[gaya.namaHari, { width: lebarSel }, i === 0 && { color: w.minggu }]}>
          {namaHariPendek(i)}
        </Text>
      ))}
    </View>
  );

  const renderItem = ({ item }: { item: number }) => (
    <BarisMinggu
      r={item}
      bulan={bulan}
      tinggi={tBaris}
      lebarSel={lebarSel}
      hariIni={hariIni}
      pilih={pilih}
      gulir={gulir}
      indikatorLibur={indikatorLibur}
      buka={buka}
    />
  );

  const grid = (
    <View style={{ width: lebarGrid, alignSelf: 'center' }} {...panGrid.panHandlers}>
      {kepalaHari}
      <View
        ref={sasaranGrid}
        collapsable={false}
        style={{ height: tBaris * 6 }}
        onStartShouldSetResponderCapture={() => ((sentuhGrid.current = Date.now()), false)}
      >
        {tinggi > 0 && (
          <FlatList
            ref={daftar}
            data={DATA}
            keyExtractor={(i) => String(i)}
            renderItem={renderItem}
            extraData={`${bulan.tahun}-${bulan.bulan}-${pilih.tahun}-${pilih.bulan}-${pilih.hari}-${gulir}-${tBaris}-${hariIni.hari}-${indikatorLibur}-${indikatorRahinan}`}
            getItemLayout={(_, i) => ({ length: tBaris, offset: tBaris * i, index: i })}
            initialScrollIndex={barisBulan(bulan)}
            initialNumToRender={8}
            windowSize={9}
            maxToRenderPerBatch={8}
            snapToOffsets={offsets}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={32}
            accessibilityLabel={`${namaBulan(bulan.bulan - 1)} ${bulan.tahun}`}
          />
        )}
      </View>
    </View>
  );

  const hitungMundur = (
    <View style={gaya.mundurBaris}>
      {hariRaya.map((x) => (
        <Pressable
          key={x.nama}
          onPress={() => buka(x.tg)}
          accessibilityRole="button"
          style={({ pressed }) => [gaya.mundur, pressed && { opacity: 0.6 }]}
        >
          <Simbol jenis="hari-raya" ukuran={18} />
          <View style={{ flexShrink: 1 }}>
            <Text style={gaya.mundurNama} numberOfLines={1}>
              {eja(x.nama)}
            </Text>
            <Text style={gaya.mundurSub} numberOfLines={1}>
              <Text style={{ color: w.aksenTeks, fontWeight: '600' }}>{tr('{n} hari lagi', { n: x.n })}</Text>
              {' · '}
              {bahasaAktif() === 'en'
                ? `${namaBulan(x.tg.bulan - 1).slice(0, 3)} ${x.tg.hari}`
                : `${x.tg.hari} ${namaBulan(x.tg.bulan - 1).slice(0, 3)}`}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );

  // Keterangan = penanda info + contoh tanggal (angka 8) + indikatornya persis seperti di grid, lalu namanya (pemilik 20 Des).
  const contoh = (label: string, isi: { bulat?: string; titik?: string; merah?: boolean }) => (
    <View style={gaya.legendaItem} key={label}>
      <View style={gaya.contohSel}>
        <View style={gaya.contohAngkaWadah}>
          <Text style={[gaya.contohAngka, isi.merah && { color: w.minggu }]}>8</Text>
          {isi.bulat && <View style={[gaya.contohBulat, { backgroundColor: isi.bulat }]} />}
        </View>
        <View style={[gaya.titik, { width: 5, height: 5, backgroundColor: isi.titik ?? 'transparent' }]} />
      </View>
      <Text style={gaya.legendaTeks} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
  const legenda = (
    <View style={gaya.legenda} accessibilityLabel="Keterangan">
      {/* Penanda info (pemilik 20 Des): kotak ini keterangan, bukan tanggal. */}
      <View style={gaya.legendaInfo}>
        <IkonGaris d={PATH.info} warna={w.abu} ukuran={18} />
      </View>
      {contoh('Purnama', { bulat: w.purnama })}
      {contoh('Tilem', { bulat: w.tilem })}
      {indikatorRahinan && contoh(tr('Rahinan'), { titik: w.amber })}
      {indikatorLibur && contoh(tr('Libur'), { titik: w.minggu, merah: true })}
    </View>
  );

  const kolomKanan = mendatar
    ? { marginLeft: kiri, paddingBottom: TINGGI_DOCK_MENDATAR + bawahAman, paddingRight: tepiKanan - 8 }
    : null;

  return (
    <View style={[gaya.akar, { paddingTop: atas }]} onLayout={(e) => setTinggi(e.nativeEvent.layout.height - atas)}>
      {mendatar ? (
        <>
          <View style={{ position: 'absolute', top: atas + 12, bottom: 12, left: tepiKiri, width: kiri - tepiKiri - 8, justifyContent: 'center' }}>
            {grid}
          </View>
          <View style={[{ flex: 1 }, kolomKanan]}>
            <BilahAtas hariIni={tombolHariIni} />
            {kepala}
            <View style={{ flex: 1 }} />
            {hitungMundur}
            {legenda}
          </View>
        </>
      ) : (
        <>
          <BilahAtas hariIni={tombolHariIni} />
          {kepala}
          {grid}
          {/* Hitung mundur & keterangan selalu tepat di bawah baris ke-6 (patokan pemilik 20 Des: posisi tetap
              di semua bulan, karena sebagian bulan butuh 6 minggu; dulu menempel di dock, terlalu jauh). */}
          <View style={{ flex: 1, paddingTop: 12 }}>
            {hitungMundur}
            {legenda}
          </View>
        </>
      )}

      {popout && (
        <>
          <Pressable
            style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.62)' }]}
            onPress={() => setPopout(false)}
            accessibilityLabel={tr('Tutup')}
            accessibilityRole="button"
          />
          <View
            pointerEvents="box-none"
            style={[
              gaya.wadahPopout,
              { top: atas + (mendatar ? 12 : TINGGI_ATAS + 8) },
              mendatar && { left: tepiKiri, width: kiri - tepiKiri - 8, bottom: 12, justifyContent: 'center' },
            ]}
          >
            <PopoutTanggal hari={hp} tutup={() => setPopout(false)} gantiHari={gantiHariPopout} />
          </View>
          <View style={[gaya.wadahKartu, mendatar && { left: kiri, right: tepiKanan - 8, bottom: TINGGI_DOCK_MENDATAR + bawahAman }]}>
            <KartuRahinan hari={hp} geser={nomorHari(pilih) - nomorHari(hariIni)} lihatRing />
          </View>
        </>
      )}

      {pemilih === 'bulan' && (
        <PemilihBulan
          tahunAwal={bulan.tahun}
          bulanAktif={bulan}
          hariIni={hariIni}
          pilih={(b) => {
            lompat(b);
            setPemilih(null);
          }}
          tutup={() => setPemilih(null)}
        />
      )}
      {pemilih === 'tahun' && (
        <RollerTahun
          awal={bulan.tahun}
          tutup={() => setPemilih(null)}
          pilih={(th) => {
            lompat({ tahun: th, bulan: bulan.bulan });
            setPemilih(null);
          }}
        />
      )}
    </View>
  );
}

/** Satu baris (minggu). Tanggal bulan lain redup; baris yang seluruhnya di luar bulan = ruang kosong saat diam. */
const BarisMinggu = memo(function BarisMinggu({
  r,
  bulan,
  tinggi,
  lebarSel,
  hariIni,
  pilih,
  gulir,
  indikatorLibur,
  buka,
}: {
  r: number;
  bulan: Bulan;
  tinggi: number;
  lebarSel: number;
  hariIni: Tanggal;
  pilih: Tanggal;
  gulir: boolean;
  indikatorLibur: boolean;
  buka: (t: Tanggal) => void;
}) {
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const hari: HariBali[] = Array.from({ length: 7 }, (_, c) => hitungHari(dariNomorHari(AWAL + r * 7 + c)));
  const diBulan = (h: HariBali) => h.tanggal.bulan === bulan.bulan && h.tanggal.tahun === bulan.tahun;
  const semuaLuar = !hari.some(diBulan);
  const ukAngka = Math.min(36, tinggi - 14);
  return (
    // Baris yang seluruhnya di luar bulan: isi dan garis bawahnya disembunyikan saat diam (pemilik 18 Des).
    <View style={[gaya.baris, { height: tinggi }, semuaLuar && !gulir && { borderBottomColor: 'transparent' }]}>
      {hari.map((h, c) => {
        const luar = !diBulan(h);
        const kini = samaTanggal(h.tanggal, hariIni);
        const dipilih = !kini && samaTanggal(h.tanggal, pilih);
        const merah = c === 0 || (indikatorLibur && h.libur.some((l) => !l.cutiBersama));
        return (
          <Pressable
            key={c}
            style={[gaya.sel, { width: lebarSel, height: tinggi }, luar && { opacity: 0.3 }, semuaLuar && !gulir && { opacity: 0 }]}
            onPress={() => buka(h.tanggal)}
            accessibilityRole="button"
            accessibilityLabel={`${h.tanggal.hari} ${namaBulan(h.tanggal.bulan - 1)} ${h.tanggal.tahun}${h.rahinan.length ? ', ' + h.rahinan.map((x) => x.nama).join(', ') : ''}`}
          >
            {h.tanggal.hari === 1 && (
              <Text style={gaya.labelBulan}>{namaBulan(h.tanggal.bulan - 1).slice(0, 3).toUpperCase()}</Text>
            )}
            <View style={[gaya.angkaWadah, { width: ukAngka, height: ukAngka, borderRadius: ukAngka / 2 }, kini && { backgroundColor: w.kuning }, dipilih && gaya.dipilih]}>
              <Text style={[gaya.angka, merah && { color: w.minggu }, kini && { color: '#000000', fontWeight: '700' }]}>
                {h.tanggal.hari}
              </Text>
              {(h.sasih.purnama || h.sasih.tilem) && (
                <View
                  style={[
                    gaya.bulat,
                    { backgroundColor: h.sasih.purnama ? w.purnama : w.tilem },
                    
                  ]}
                />
              )}
            </View>
            <View style={gaya.titikBaris}>
              <BarisTitik hari={h} ukuran={5} jarak={3} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
});

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    kepala: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 8, minHeight: 58 },
    judulMendatar: { fontSize: t.fs(20) },
    judul: { color: w.fg, fontSize: Math.min(t.fs(28), 32), fontWeight: '700' },
    judulBaris: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    tahunTombol: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    sub: { color: w.abu, fontSize: t.fs(13), marginTop: 2 },
    kepalaHari: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: w.garis3,
    },
    namaHari: { color: w.abu, fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
    baris: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis2 },
    sel: { alignItems: 'center', justifyContent: 'center' },
    labelBulan: { position: 'absolute', top: 1, fontSize: 9, fontWeight: '700', letterSpacing: 0.6, color: w.aksenTeks },
    angkaWadah: { alignItems: 'center', justifyContent: 'center' },
    dipilih: { borderWidth: 2, borderColor: w.kuning },
    angka: { color: w.fg, fontSize: 19, fontVariant: ['tabular-nums'] },
    bulat: { position: 'absolute', right: -1, top: 0, width: 9, height: 9, borderRadius: 5 },
    titikBaris: { flexDirection: 'row', gap: 3, height: 5, marginTop: 1 },
    titik: { width: 6, height: 6, borderRadius: 3 },
    mundurBaris: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, marginBottom: 10 },
    mundur: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: w.kartu,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: w.garis2,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    mundurNama: { color: w.fg, fontSize: t.fs(13.5), fontWeight: '700' },
    mundurSub: { color: w.abu, fontSize: t.fs(11.5) },
    legenda: {
      flexDirection: 'row',
      marginHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: w.garis2,
    },
    legendaInfo: { justifyContent: 'center', paddingLeft: 12, paddingRight: 2 },
    legendaItem: { flex: 1, alignItems: 'center', gap: 3 },
    contohSel: { alignItems: 'center' },
    contohAngkaWadah: { width: 18, height: 22, alignItems: 'center', justifyContent: 'center' },
    contohAngka: { color: w.fg, fontSize: 15, fontVariant: ['tabular-nums'] },
    contohBulat: { position: 'absolute', right: -4, top: -1, width: 7, height: 7, borderRadius: 4 },
    legendaTeks: { color: w.abu, fontSize: 11.5 },
    wadahPopout: { position: 'absolute', left: 14, right: 14 },
    wadahKartu: { position: 'absolute', left: 0, right: 0, bottom: 4, minHeight: 120, justifyContent: 'center' },
  });
};
