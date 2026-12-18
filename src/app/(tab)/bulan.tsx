import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IkonGaris, IkonPanah, PATH } from '@/komponen/Ikon';
import { kunciPenjelasan } from '@/penjelasan/isi';
import { PemilihBulan, RollerTahun } from '@/komponen/PemilihBulan';
import { hariDalamMinggu, hitungHari, jumlahHariBulan, teksPenanggal, tingkatHariRaya, nomorHari, samaTanggal, tambahHari, type Tanggal } from '@/mesin';
import { BilahAtas } from '@/komponen/BilahAtas';
import { BarisTitik } from '@/komponen/BarisTitik';
import { KartuRahinan } from '@/komponen/KartuRahinan';
import { useKalender } from '@/state/kalender';
import { GerakPutar } from '@/komponen/GerakPutar';
import { TINGGI_DOCK_MENDATAR, useTataLetak } from '@/tata-letak';
import { useEja, usePengaturan } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';
import { bahasaAktif, namaBulan, namaHari, namaHariPendek, tr } from '@/bahasa';

/** Mode bulan: kolom = wuku (Redite s/d Saniscara), baris = hari, seperti demo. */
export default function Bulan() {
  const { hariIni, tanggal, setGeser, setLembar } = useKalender();
  const { top: atas, bottom: bawahAman } = useSafeAreaInsets();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const { indikatorRahinan, indikatorLibur } = usePengaturan();
  const [bulan, setBulan] = useState({
    tahun: tanggal.tahun,
    bulan: tanggal.bulan,
  });
  const [pilih, setPilih] = useState<Tanggal>(tanggal);
  const { mendatar, kiri, tepiKiri, tepiKanan } = useTataLetak();
  const [pemilih, setPemilih] = useState<'bulan' | 'tahun' | null>(null);
  const [tinggi, setTinggi] = useState(0);
  // Tinggi baris menyesuaikan layar yang terlihat: tegak menyisakan ruang panel tanggal, mendatar memenuhi tinggi.
  const jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const tKepala = mendatar ? 34 : 44;
  const tKaki = mendatar ? 18 : 26;
  // Mendatar: grid di kolom kiri dengan proporsi sel seperti tegak (lebar sel ≈ 1,1 x tinggi), setinggi layar.
  // Judul bulan pindah ke kolom kanan, jadi grid memakai seluruh tinggi layar.
  const lebarSel = (kiri - tepiKiri - 8 - 52) / 6;
  const tBaris = !tinggi
    ? 50
    : mendatar
      ? jepit(Math.min((tinggi - 16 - tKepala - tKaki) / 7, lebarSel / 1.1), 20, 110)
      : jepit((tinggi - 64 - 70 - tKepala - tKaki - 150) / 7, 34, 50);
  // Sel besar (web lebar): angka ikut membesar.
  const skalaSel = mendatar ? Math.max(0.85, tBaris / 50) : 1;
  const tAngka = mendatar ? Math.min(tBaris - 4, 32 * skalaSel) : Math.min(32, tBaris - 4);
  const lebarGrid = mendatar ? Math.min(kiri - tepiKiri - 8, 52 + 6 * tBaris * 1.1) : undefined;

  // Tanggal ring berubah (geser/panah di beranda): mode bulan ikut membuka tanggal itu.
  useEffect(() => {
    setPilih((p) => (samaTanggal(p, tanggal) ? p : tanggal));
    setBulan((b) => (b.tahun === tanggal.tahun && b.bulan === tanggal.bulan ? b : { tahun: tanggal.tahun, bulan: tanggal.bulan }));
  }, [tanggal]);

  // Ganti bulan: tanggal terpilih pindah ke hari ini (bila di bulan itu) atau tanggal 1, seperti demo.
  useEffect(() => {
    setPilih((p) => {
      if (p.tahun === bulan.tahun && p.bulan === bulan.bulan) return p;
      if (hariIni.tahun === bulan.tahun && hariIni.bulan === bulan.bulan) return hariIni;
      return { ...bulan, hari: 1 };
    });
  }, [bulan, hariIni]);

  // Tanggal terpilih ikut jadi tanggal ring, supaya tab Kalender ke mode ring membuka tanggal yang sama.
  // Hanya saat PILIHAN berubah, bukan saat hari ini berganti (tengah malam). Dulu efek ini juga jalan saat hariIni
  // berganti, padahal efek [tanggal] di atas juga memindah pilihan: keduanya saling membalik geser 0 <-> -1 tanpa
  // henti, sehingga tanggal berkedip antara kemarin dan hari ini sampai app ditutup (laporan pemilik 18 Des).
  const hariIniRef = useRef(hariIni);
  hariIniRef.current = hariIni;
  useEffect(() => {
    setGeser(nomorHari(pilih) - nomorHari(hariIniRef.current));
  }, [pilih, setGeser]);

  const pindah = (d: number) =>
    setBulan((b) => {
      const m = b.bulan - 1 + d;
      return {
        tahun: b.tahun + Math.floor(m / 12),
        bulan: (((m % 12) + 12) % 12) + 1,
      };
    });

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > 40) pindah(g.dx < 0 ? 1 : -1);
        },
      }),
    [],
  );

  const kolom = useMemo(() => {
    const awal: Tanggal = { ...bulan, hari: 1 };
    const minggu0 = tambahHari(awal, -hariDalamMinggu(awal));
    const akhir: Tanggal = {
      ...bulan,
      hari: jumlahHariBulan(bulan.tahun, bulan.bulan),
    };
    const n = Math.ceil((nomorHari(akhir) - nomorHari(minggu0) + 1) / 7);
    return Array.from({ length: n }, (_, c) => Array.from({ length: 7 }, (_, r) => hitungHari(tambahHari(minggu0, c * 7 + r))));
  }, [bulan]);

  const hp = hitungHari(pilih);
  const sakaInfo = hitungHari({ ...bulan, hari: 15 }).sasih;

  const keHariIni = () => {
    setPilih(hariIni);
    setBulan({ tahun: hariIni.tahun, bulan: hariIni.bulan });
  };

  const kepala = (
    <View style={[gaya.kepala, mendatar && gaya.kepalaMendatar]}>
      <View style={{ flex: 1 }}>
        <View style={gaya.judulBaris} accessibilityRole="header">
          <Pressable onPress={() => setPemilih('bulan')} accessibilityLabel={tr('Pilih bulan')} accessibilityRole="button">
            <Text style={[gaya.judul, mendatar && gaya.judulMendatar]}>{namaBulan(bulan.bulan - 1)}</Text>
          </Pressable>
          <Pressable
            onPress={() => setPemilih('tahun')}
            accessibilityLabel={tr('Pilih tahun')}
            accessibilityRole="button"
            style={gaya.tahunTombol}
          >
            <Text style={[gaya.judul, mendatar && gaya.judulMendatar]}>{bulan.tahun}</Text>
            <IkonGaris d="M4 8l8 8 8-8" warna={w.amber} ukuran={13} />
          </Pressable>
        </View>
        <View style={gaya.sakaBaris}>
          <Text style={gaya.saka}>Saka {sakaInfo.tahunSaka}</Text>
        </View>
      </View>
      <Pressable accessibilityLabel={tr('Bulan sebelumnya')} onPress={() => pindah(-1)} style={gaya.navBtn} hitSlop={6}>
        <IkonPanah warna={w.merah} arah="kiri" tinggi={18} />
      </Pressable>
      <Pressable accessibilityLabel={tr('Bulan berikutnya')} onPress={() => pindah(1)} style={gaya.navBtn} hitSlop={6}>
        <IkonPanah warna={w.merah} arah="kanan" tinggi={18} />
      </Pressable>
    </View>
  );

  const grid = (
    <View style={gaya.grid}>
      <View style={gaya.kolomLabel}>
        <View style={[gaya.selKepala, { height: tKepala }]}>
          <Text style={gaya.labelKecil}>Wuku</Text>
          <View style={gaya.pemisah} />
          <Text style={gaya.labelKecil}>Bhatara</Text>
        </View>
        {[0, 1, 2, 3, 4, 5, 6].map(namaHariPendek).map((d, i) => (
          <View key={d} style={[gaya.sel, { height: tBaris }]}>
            <Text style={[gaya.labelHari, i === 0 && { color: w.minggu }]}>{d}</Text>
          </View>
        ))}
        <View style={[gaya.selKaki, { height: tKaki }]}>
          <Text style={gaya.labelKecil}>Ingkel</Text>
        </View>
      </View>
      {kolom.map((minggu, c) => (
        <View key={c} style={gaya.kolom}>
          <View style={[gaya.selKepala, { height: tKepala }]}>
            <Text style={gaya.wuku} numberOfLines={1} adjustsFontSizeToFit>
              {minggu[0].wuku}
            </Text>
            <View style={gaya.pemisah} />
            <Text style={gaya.bhatara} numberOfLines={1} adjustsFontSizeToFit>
              {minggu[0].bhatara}
            </Text>
          </View>
          {minggu.map((h, r) => {
            const luar = h.tanggal.bulan !== bulan.bulan;
            const kini = samaTanggal(h.tanggal, hariIni);
            const dipilih = samaTanggal(h.tanggal, pilih);
            const merah = r === 0 || (indikatorLibur && h.libur.some((l) => !l.cutiBersama));
            const raya = indikatorRahinan ? tingkatHariRaya(h.rahinan) : undefined;
            return (
              <Pressable
                key={r}
                style={[gaya.sel, { height: tBaris }]}
                onPress={() => setPilih(h.tanggal)}
                accessibilityLabel={`${h.tanggal.hari} ${namaBulan(h.tanggal.bulan - 1)}${h.rahinan.length ? ', ' + h.rahinan.map((x) => x.nama).join(', ') : ''}`}
              >
                <View
                  style={[
                    gaya.angkaWadah,
                    { width: tAngka, height: tAngka, borderRadius: tAngka / 2 },
                    kini && gaya.hariIni,
                    dipilih && !kini && !raya && gaya.dipilih,
                  ]}
                >
                  {/* Ring merah hari raya besar: tebal = hari raya utama, tipis = rangkaiannya. Ukurannya sama
                      dengan lingkaran angka, jadi angka & titik tidak bergeser. Bila dipilih, cincin kuning masuk ke dalam. */}
                  {raya && (
                    <View
                      pointerEvents="none"
                      style={[
                        gaya.cincin,
                        { borderRadius: tAngka / 2 },
                        raya === 'utama' ? gaya.cincinUtama : gaya.cincinRangkaian,
                        luar && { opacity: 0.3 },
                      ]}
                    />
                  )}
                  {raya && dipilih && !kini && (
                    <View pointerEvents="none" style={[gaya.cincinPilih, { borderRadius: tAngka / 2 }]} />
                  )}
                  <Text
                    style={[
                      gaya.angka,
                      skalaSel !== 1 && { fontSize: 17 * skalaSel },
                      merah && { color: w.minggu },
                      luar && { opacity: 0.3 },
                      kini && { color: w.bg, fontWeight: '700' },
                    ]}
                  >
                    {h.tanggal.hari}
                  </Text>
                  {(h.sasih.purnama || h.sasih.tilem) && (
                    <View
                      style={[
                        gaya.bulat,
                        {
                          backgroundColor: h.sasih.purnama ? w.purnama : w.tilem,
                        },
                        raya && gaya.bulatBerbatas,
                        luar && { opacity: 0.3 },
                      ]}
                    />
                  )}
                </View>
                <View style={[gaya.titikBaris, luar && { opacity: 0.3 }]}>
                  <BarisTitik hari={h} ukuran={5} jarak={3} />
                </View>
              </Pressable>
            );
          })}
          <View style={[gaya.selKaki, { height: tKaki }]}>
            <Text style={gaya.labelKecil}>{minggu[0].ingkel}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  // Ketuk rahinan/libur di panel tanggal = lembar penjelasan singkat; tombolnya "Lihat ring".
  const bukaPenjelasan = (nama: string) => {
    const libur = indikatorLibur ? hp.libur : [];
    const tagLibur = libur.some((l) => !l.cutiBersama) ? 'Libur nasional' : libur.length ? 'Cuti bersama' : undefined;
    setLembar({
      nama,
      tanggal: pilih,
      // Nyepi sekaligus libur: rahinan diberi tag libur seperti di kartu beranda.
      libur: nama.toLowerCase().includes('nyepi') ? tagLibur : undefined,
      semua: hp.rahinan.map((r) => r.nama),
      lihatRing: true,
    });
  };

  const panel = (
    <ScrollView style={gaya.panel} contentContainerStyle={{ gap: 4, paddingBottom: 16 }}>
      <View style={gaya.panelKepala}>
        <Text style={gaya.panelJudul}>
          {bahasaAktif() === 'en'
            ? `${namaHari(hariDalamMinggu(pilih))}, ${namaBulan(pilih.bulan - 1)} ${pilih.hari}, ${pilih.tahun}`
            : `${namaHari(hariDalamMinggu(pilih))}, ${pilih.hari} ${namaBulan(pilih.bulan - 1)} ${pilih.tahun}`}
        </Text>
        {!samaTanggal(pilih, hariIni) && (
          <Pressable onPress={keHariIni} style={gaya.tombolUtama} accessibilityRole="button">
            <Text style={gaya.tombolUtamaTeks}>{tr('Kembali ke hari ini')}</Text>
          </Pressable>
        )}
      </View>
      <Text style={gaya.panelSub}>
        {hp.wewaran[6]} {eja(hp.wewaran[4])} {hp.wuku} · Urip {hp.pawukon.urip} · Sasih {hp.sasih.sasih}
        {hp.sasih.nampih ? ' (nampih)' : ''} · {teksPenanggal(hp.sasih)}
      </Text>
      {/* Mendatar (web lebar, HP dimiringkan): tumpukan kartu seperti beranda ring (rahinan hari itu atau yang
          berikutnya, sponsor di urutan ke-2). Tegak tetap daftar teks yang bisa diketuk. */}
      {mendatar ? (
        <View style={gaya.kartuMendatar}>
          <KartuRahinan hari={hp} geser={nomorHari(pilih) - nomorHari(hariIni)} lihatRing />
        </View>
      ) : hp.rahinan.length ? (
        hp.rahinan.map((r) => (
          <Pressable
            key={r.nama}
            onPress={() => bukaPenjelasan(r.nama)}
            accessibilityRole="button"
            accessibilityHint={tr('Ketuk untuk penjelasan singkat')}
            style={({ pressed }) => [gaya.acara, pressed && { opacity: 0.6 }]}
          >
            <View
              style={[
                gaya.garisAcara,
                {
                  backgroundColor: r.jenis === 'bulan' ? (hp.sasih.purnama ? w.purnama : w.tilem) : w.amber,
                },
              ]}
            />
            <Text style={[gaya.rahinan, { flexShrink: 1 }]}>{eja(r.nama)}</Text>
            <IkonGaris d={PATH.info} warna={w.abu} ukuran={16} />
          </Pressable>
        ))
      ) : (
        <Text style={gaya.kosong}>{tr('Tidak ada rahinan')}</Text>
      )}
      {(indikatorLibur && !mendatar ? hp.libur : []).map((l) => (
        <Pressable
          key={l.nama}
          onPress={() =>
            setLembar({
              nama: l.nama,
              kunci: kunciPenjelasan(l.nama, true),
              tanggal: pilih,
              libur: l.cutiBersama ? 'Cuti bersama' : 'Libur nasional',
              lihatRing: true,
            })
          }
          accessibilityRole="button"
          accessibilityHint={tr('Ketuk untuk penjelasan singkat')}
          style={({ pressed }) => [gaya.acara, pressed && { opacity: 0.6 }]}
        >
          <View style={[gaya.garisAcara, { backgroundColor: w.minggu }]} />
          <Text style={[gaya.rahinan, { flexShrink: 1 }]}>
            {tr(l.nama)}
            {l.cutiBersama ? ` (${tr('cuti bersama')})` : ''}
          </Text>
          <IkonGaris d={PATH.info} warna={w.abu} ukuran={16} />
        </Pressable>
      ))}
      <View style={gaya.aksi}>
        <Pressable
          onPress={() => {
            setGeser(nomorHari(pilih) - nomorHari(hariIni));
            router.navigate('/');
          }}
          style={gaya.tombol}
        >
          <Text style={gaya.tombolTeks}>{tr('Lihat ring')}</Text>
        </Pressable>
      </View>
      <View style={gaya.legenda}>
        <View style={[gaya.bulatLegenda, { backgroundColor: w.purnama }]} />
        <Text style={gaya.legendaTeks}>Purnama</Text>
        <View style={[gaya.bulatLegenda, { backgroundColor: w.tilem }]} />
        <Text style={gaya.legendaTeks}>Tilem</Text>
        {indikatorRahinan && (
          <>
            <View style={[gaya.titik, gaya.titikRahinan]} />
            <Text style={gaya.legendaTeks}>{tr('Rahinan')}</Text>
          </>
        )}
        {indikatorLibur && (
          <>
            <View style={[gaya.titik, gaya.titikLibur]} />
            <Text style={gaya.legendaTeks}>{tr('Libur')}</Text>
          </>
        )}
        {indikatorRahinan && (
          <>
            <View style={gaya.cincinLegenda} />
            <Text style={gaya.legendaTeks}>{tr('Hari raya besar')}</Text>
          </>
        )}
      </View>
    </ScrollView>
  );

  return (
    <View
      style={[gaya.akar, { paddingTop: atas }]}
      onLayout={(e) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      {/* Pohon elemen sama untuk tegak & mendatar (hanya gaya yang berubah), jadi grid tidak dibuat ulang saat HP
          diputar. Mendatar: grid melayang di kolom kiri setinggi layar; bilah atas, judul dan panel di kolom kanan. */}
      <View
        style={[
          { flex: 1 },
          mendatar && { marginLeft: kiri, paddingBottom: TINGGI_DOCK_MENDATAR + bawahAman, paddingRight: tepiKanan - 8 },
        ]}
      >
        <GerakPutar mendatar={mendatar}>
          <BilahAtas />
          {kepala}
        </GerakPutar>
        <View
          style={
            mendatar
              ? {
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: -kiri,
                  width: kiri,
                  paddingLeft: tepiKiri,
                  paddingRight: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                }
              : undefined
          }
        >
          {/* Saat diputar, grid meluncur & berubah ukuran dengan mulus dari tempat lama ke tempat baru. */}
          <GerakPutar mendatar={mendatar} skala style={mendatar ? { width: lebarGrid } : undefined}>
            {grid}
          </GerakPutar>
        </View>
        <GerakPutar mendatar={mendatar} style={{ flex: 1 }}>
          {panel}
        </GerakPutar>
      </View>
      {pemilih === 'bulan' && (
        <PemilihBulan
          tahunAwal={bulan.tahun}
          bulanAktif={bulan}
          hariIni={hariIni}
          pilih={(b) => {
            setBulan(b);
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
            setBulan((b) => ({ ...b, tahun: th }));
            setPemilih(null);
          }}
        />
      )}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    kepala: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 10,
    },
    kepalaMendatar: { marginBottom: 4, minHeight: 42 },
    judulMendatar: { fontSize: t.fs(20) },
    judul: { color: w.fg, fontSize: Math.min(t.fs(28), 32), fontWeight: '700' },
    judulBaris: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    tahunTombol: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    panelKepala: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    tombolUtama: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 99,
      backgroundColor: w.amber,
    },
    tombolUtamaTeks: {
      color: w.gelapTeks,
      fontSize: t.fs(13),
      fontWeight: '600',
    },
    acara: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 2,
      minHeight: 32,
    },
    garisAcara: { width: 3, height: 18, borderRadius: 2 },
    sakaBaris: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 2,
    },
    saka: { color: w.abu, fontSize: 13 },
    navBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    grid: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: w.garis2,
      marginHorizontal: 4,
    },
    kolomLabel: { width: 44 },
    kolom: {
      flex: 1,
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: w.garis2,
    },
    selKepala: {
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 2,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: w.garis2,
    },
    // Garis pembatas mendatar antara nama wuku dan bhatara di kepala kolom.
    pemisah: { alignSelf: 'stretch', height: StyleSheet.hairlineWidth, backgroundColor: w.garis2, marginVertical: 2, marginHorizontal: 2 },
    selKaki: { height: 26, justifyContent: 'center', alignItems: 'center' },
    sel: {
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: w.garis,
    },
    labelKecil: { color: w.abu, fontSize: 11 },
    labelHari: { color: w.abu, fontSize: 12 },
    wuku: { color: w.fg, fontSize: 11, fontWeight: '700' },
    bhatara: { color: w.abu, fontSize: 11 },
    angkaWadah: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    hariIni: { backgroundColor: w.fg },
    dipilih: { borderWidth: 1.5, borderColor: w.amber },
    angka: { color: w.fg, fontSize: 17, fontVariant: ['tabular-nums'] },
    bulat: {
      position: 'absolute',
      right: -3,
      top: -1,
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    titikBaris: { flexDirection: 'row', gap: 3, height: 5, marginTop: 2 },
    titik: { width: 5, height: 5, borderRadius: 2.5 },
    titikRahinan: { backgroundColor: w.amber },
    titikLibur: { backgroundColor: w.tilem },
    kartuMendatar: { marginHorizontal: -16, marginTop: 8, marginBottom: 4 },
    panel: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
    panelJudul: {
      color: w.fg,
      fontSize: t.fs(15),
      fontWeight: '600',
      flexShrink: 1,
    },
    panelSub: { color: w.abu, fontSize: t.fs(13) },
    rahinan: { color: w.fg, fontSize: t.fs(14) },
    kosong: { color: w.abuGelap, fontSize: t.fs(13) },
    aksi: { flexDirection: 'row', gap: 8, marginTop: 8 },
    tombol: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 99,
      borderWidth: 1,
      borderColor: w.amber,
    },
    tombolTeks: { color: w.amber, fontSize: t.fs(13), fontWeight: '600' },
    legenda: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 4,
      alignItems: 'center',
      gap: 6,
      marginTop: 10,
    },
    bulatLegenda: { width: 8, height: 8, borderRadius: 4 },
    cincin: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    cincinUtama: { borderWidth: 2.5, borderColor: w.merah },
    cincinRangkaian: { borderWidth: 1, borderColor: w.merah },
    cincinPilih: { position: 'absolute', top: 3.5, left: 3.5, right: 3.5, bottom: 3.5, borderWidth: 1.5, borderColor: w.amber },
    bulatBerbatas: { borderWidth: 1.5, borderColor: w.bg, width: 10, height: 10, borderRadius: 5, right: -4, top: -2 },
    cincinLegenda: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: w.merah },
    legendaTeks: { color: w.abu, fontSize: 11, marginRight: 6 },
  });
};
