import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IkonPanah } from '@/komponen/Ikon';
import { hariDalamMinggu, hitungHari, jumlahHariBulan, nomorHari, samaTanggal, tambahHari, type Tanggal } from '@/mesin';
import { BilahAtas } from '@/komponen/BilahAtas';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useEja } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';

const BULAN = [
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
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/** Mode bulan: kolom = wuku (Redite s/d Saniscara), baris = hari, seperti demo. */
export default function Bulan() {
  const { hariIni, tanggal, setGeser } = useKalender();
  const atas = useSafeAreaInsets().top;
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const [bulan, setBulan] = useState({ tahun: tanggal.tahun, bulan: tanggal.bulan });
  const [pilih, setPilih] = useState<Tanggal>(tanggal);
  const mendatar = useMendatar();
  const [tinggi, setTinggi] = useState(0);
  // Tinggi baris menyesuaikan layar yang terlihat: tegak menyisakan ruang panel tanggal, mendatar memenuhi tinggi.
  const jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const tKepala = mendatar ? 34 : 44;
  const tKaki = mendatar ? 18 : 26;
  const tBaris = !tinggi
    ? 50
    : mendatar
      ? jepit((tinggi - 46 - tKepala - tKaki) / 7, 24, 50)
      : jepit((tinggi - 64 - 70 - tKepala - tKaki - 150) / 7, 34, 50);
  const tAngka = Math.min(32, tBaris - 4);

  const pindah = (d: number) =>
    setBulan((b) => {
      const m = b.bulan - 1 + d;
      return { tahun: b.tahun + Math.floor(m / 12), bulan: (((m % 12) + 12) % 12) + 1 };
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
    const akhir: Tanggal = { ...bulan, hari: jumlahHariBulan(bulan.tahun, bulan.bulan) };
    const n = Math.ceil((nomorHari(akhir) - nomorHari(minggu0) + 1) / 7);
    return Array.from({ length: n }, (_, c) => Array.from({ length: 7 }, (_, r) => hitungHari(tambahHari(minggu0, c * 7 + r))));
  }, [bulan]);

  const hp = hitungHari(pilih);
  const sakaInfo = hitungHari({ ...bulan, hari: 15 }).sasih;

  return (
    <View
      style={[gaya.akar, { paddingTop: atas }]}
      onLayout={(e) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      {mendatar ? (
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ flex: 1.5 }}>
            <View style={[gaya.kepala, mendatar && gaya.kepalaMendatar]}>
              <View style={{ flex: 1 }}>
                <Text style={[gaya.judul, mendatar && gaya.judulMendatar]} accessibilityRole="header">
                  {BULAN[bulan.bulan - 1]} {bulan.tahun}
                </Text>
                <View style={gaya.sakaBaris}>
                  <Text style={gaya.saka}>Saka {sakaInfo.tahunSaka}</Text>
                  {sakaInfo.perkiraan && <Text style={gaya.lencana}>perkiraan</Text>}
                </View>
              </View>
              <Pressable accessibilityLabel="Bulan sebelumnya" onPress={() => pindah(-1)} style={gaya.navBtn} hitSlop={6}>
                <IkonPanah warna={w.merah} arah="kiri" tinggi={18} />
              </Pressable>
              <Pressable accessibilityLabel="Bulan berikutnya" onPress={() => pindah(1)} style={gaya.navBtn} hitSlop={6}>
                <IkonPanah warna={w.merah} arah="kanan" tinggi={18} />
              </Pressable>
            </View>

            <View style={gaya.grid}>
              <View style={gaya.kolomLabel}>
                <View style={[gaya.selKepala, { height: tKepala }]}>
                  <Text style={gaya.labelKecil}>Wuku</Text>
                  <Text style={gaya.labelKecil}>Bhatara</Text>
                </View>
                {HARI_PENDEK.map((d, i) => (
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
                    <Text style={gaya.bhatara} numberOfLines={1} adjustsFontSizeToFit>
                      {minggu[0].bhatara}
                    </Text>
                  </View>
                  {minggu.map((h, r) => {
                    const luar = h.tanggal.bulan !== bulan.bulan;
                    const kini = samaTanggal(h.tanggal, hariIni);
                    const dipilih = samaTanggal(h.tanggal, pilih);
                    const merah = r === 0 || h.libur.some((l) => !l.cutiBersama);
                    const titik = h.rahinan.some((x) => x.jenis !== 'bulan');
                    return (
                      <Pressable
                        key={r}
                        style={[gaya.sel, { height: tBaris }]}
                        onPress={() => setPilih(h.tanggal)}
                        accessibilityLabel={`${h.tanggal.hari} ${BULAN[h.tanggal.bulan - 1]}${h.rahinan.length ? ', ' + h.rahinan.map((x) => x.nama).join(', ') : ''}`}
                      >
                        <View
                          style={[
                            gaya.angkaWadah,
                            { width: tAngka, height: tAngka, borderRadius: tAngka / 2 },
                            kini && gaya.hariIni,
                            dipilih && !kini && gaya.dipilih,
                          ]}
                        >
                          <Text
                            style={[
                              gaya.angka,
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
                                { backgroundColor: h.sasih.purnama ? w.purnama : w.tilem },
                                luar && { opacity: 0.3 },
                              ]}
                            />
                          )}
                        </View>
                        <View style={[gaya.titik, { opacity: titik ? (luar ? 0.3 : 1) : 0 }]} />
                      </Pressable>
                    );
                  })}
                  <View style={[gaya.selKaki, { height: tKaki }]}>
                    <Text style={gaya.labelKecil}>{minggu[0].ingkel}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <BilahAtas />
            <ScrollView style={gaya.panel} contentContainerStyle={{ gap: 4, paddingBottom: 16 }}>
              <Text style={gaya.panelJudul}>
                {HARI[hariDalamMinggu(pilih)]}, {pilih.hari} {BULAN[pilih.bulan - 1]} {pilih.tahun}
              </Text>
              <Text style={gaya.panelSub}>
                {hp.wewaran[6]} {eja(hp.wewaran[4])} {hp.wuku} · Urip {hp.pawukon.urip} · Sasih {hp.sasih.sasih}
                {hp.sasih.nampih ? ' (nampih)' : ''}
                {hp.sasih.perkiraan ? ' (perkiraan)' : ''}
              </Text>
              {hp.rahinan.length ? (
                hp.rahinan.map((r) => (
                  <Text key={r.nama} style={gaya.rahinan}>
                    • {eja(r.nama)}
                    {r.perkiraan ? <Text style={gaya.perk}> perkiraan</Text> : null}
                  </Text>
                ))
              ) : (
                <Text style={gaya.kosong}>Tidak ada rahinan</Text>
              )}
              {hp.libur.map((l) => (
                <Text key={l.nama} style={[gaya.rahinan, { color: w.minggu }]}>
                  • {l.nama}
                  {l.cutiBersama ? ' (cuti bersama)' : ''}
                </Text>
              ))}
              <View style={gaya.aksi}>
                <Pressable
                  onPress={() => {
                    setGeser(nomorHari(pilih) - nomorHari(hariIni));
                    router.navigate('/');
                  }}
                  style={gaya.tombol}
                >
                  <Text style={gaya.tombolTeks}>Lihat ring</Text>
                </Pressable>
                {!samaTanggal(pilih, hariIni) && (
                  <Pressable
                    onPress={() => {
                      setPilih(hariIni);
                      setBulan({ tahun: hariIni.tahun, bulan: hariIni.bulan });
                    }}
                    style={gaya.tombol}
                  >
                    <Text style={gaya.tombolTeks}>Kembali ke hari ini</Text>
                  </Pressable>
                )}
              </View>
              <View style={gaya.legenda}>
                <View style={[gaya.bulatLegenda, { backgroundColor: w.purnama }]} />
                <Text style={gaya.legendaTeks}>Purnama</Text>
                <View style={[gaya.bulatLegenda, { backgroundColor: w.tilem }]} />
                <Text style={gaya.legendaTeks}>Tilem</Text>
                <View style={[gaya.titik, { opacity: 1 }]} />
                <Text style={gaya.legendaTeks}>Rahinan</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      ) : (
        <>
          <BilahAtas />
          <View style={[gaya.kepala, mendatar && gaya.kepalaMendatar]}>
            <View style={{ flex: 1 }}>
              <Text style={[gaya.judul, mendatar && gaya.judulMendatar]} accessibilityRole="header">
                {BULAN[bulan.bulan - 1]} {bulan.tahun}
              </Text>
              <View style={gaya.sakaBaris}>
                <Text style={gaya.saka}>Saka {sakaInfo.tahunSaka}</Text>
                {sakaInfo.perkiraan && <Text style={gaya.lencana}>perkiraan</Text>}
              </View>
            </View>
            <Pressable accessibilityLabel="Bulan sebelumnya" onPress={() => pindah(-1)} style={gaya.navBtn} hitSlop={6}>
              <IkonPanah warna={w.merah} arah="kiri" tinggi={18} />
            </Pressable>
            <Pressable accessibilityLabel="Bulan berikutnya" onPress={() => pindah(1)} style={gaya.navBtn} hitSlop={6}>
              <IkonPanah warna={w.merah} arah="kanan" tinggi={18} />
            </Pressable>
          </View>

          <View style={gaya.grid}>
            <View style={gaya.kolomLabel}>
              <View style={[gaya.selKepala, { height: tKepala }]}>
                <Text style={gaya.labelKecil}>Wuku</Text>
                <Text style={gaya.labelKecil}>Bhatara</Text>
              </View>
              {HARI_PENDEK.map((d, i) => (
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
                  <Text style={gaya.bhatara} numberOfLines={1} adjustsFontSizeToFit>
                    {minggu[0].bhatara}
                  </Text>
                </View>
                {minggu.map((h, r) => {
                  const luar = h.tanggal.bulan !== bulan.bulan;
                  const kini = samaTanggal(h.tanggal, hariIni);
                  const dipilih = samaTanggal(h.tanggal, pilih);
                  const merah = r === 0 || h.libur.some((l) => !l.cutiBersama);
                  const titik = h.rahinan.some((x) => x.jenis !== 'bulan');
                  return (
                    <Pressable
                      key={r}
                      style={[gaya.sel, { height: tBaris }]}
                      onPress={() => setPilih(h.tanggal)}
                      accessibilityLabel={`${h.tanggal.hari} ${BULAN[h.tanggal.bulan - 1]}${h.rahinan.length ? ', ' + h.rahinan.map((x) => x.nama).join(', ') : ''}`}
                    >
                      <View
                        style={[
                          gaya.angkaWadah,
                          { width: tAngka, height: tAngka, borderRadius: tAngka / 2 },
                          kini && gaya.hariIni,
                          dipilih && !kini && gaya.dipilih,
                        ]}
                      >
                        <Text
                          style={[
                            gaya.angka,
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
                              { backgroundColor: h.sasih.purnama ? w.purnama : w.tilem },
                              luar && { opacity: 0.3 },
                            ]}
                          />
                        )}
                      </View>
                      <View style={[gaya.titik, { opacity: titik ? (luar ? 0.3 : 1) : 0 }]} />
                    </Pressable>
                  );
                })}
                <View style={[gaya.selKaki, { height: tKaki }]}>
                  <Text style={gaya.labelKecil}>{minggu[0].ingkel}</Text>
                </View>
              </View>
            ))}
          </View>

          <ScrollView style={gaya.panel} contentContainerStyle={{ gap: 4, paddingBottom: 16 }}>
            <Text style={gaya.panelJudul}>
              {HARI[hariDalamMinggu(pilih)]}, {pilih.hari} {BULAN[pilih.bulan - 1]} {pilih.tahun}
            </Text>
            <Text style={gaya.panelSub}>
              {hp.wewaran[6]} {eja(hp.wewaran[4])} {hp.wuku} · Urip {hp.pawukon.urip} · Sasih {hp.sasih.sasih}
              {hp.sasih.nampih ? ' (nampih)' : ''}
              {hp.sasih.perkiraan ? ' (perkiraan)' : ''}
            </Text>
            {hp.rahinan.length ? (
              hp.rahinan.map((r) => (
                <Text key={r.nama} style={gaya.rahinan}>
                  • {eja(r.nama)}
                  {r.perkiraan ? <Text style={gaya.perk}> perkiraan</Text> : null}
                </Text>
              ))
            ) : (
              <Text style={gaya.kosong}>Tidak ada rahinan</Text>
            )}
            {hp.libur.map((l) => (
              <Text key={l.nama} style={[gaya.rahinan, { color: w.minggu }]}>
                • {l.nama}
                {l.cutiBersama ? ' (cuti bersama)' : ''}
              </Text>
            ))}
            <View style={gaya.aksi}>
              <Pressable
                onPress={() => {
                  setGeser(nomorHari(pilih) - nomorHari(hariIni));
                  router.navigate('/');
                }}
                style={gaya.tombol}
              >
                <Text style={gaya.tombolTeks}>Lihat ring</Text>
              </Pressable>
              {!samaTanggal(pilih, hariIni) && (
                <Pressable
                  onPress={() => {
                    setPilih(hariIni);
                    setBulan({ tahun: hariIni.tahun, bulan: hariIni.bulan });
                  }}
                  style={gaya.tombol}
                >
                  <Text style={gaya.tombolTeks}>Kembali ke hari ini</Text>
                </Pressable>
              )}
            </View>
            <View style={gaya.legenda}>
              <View style={[gaya.bulatLegenda, { backgroundColor: w.purnama }]} />
              <Text style={gaya.legendaTeks}>Purnama</Text>
              <View style={[gaya.bulatLegenda, { backgroundColor: w.tilem }]} />
              <Text style={gaya.legendaTeks}>Tilem</Text>
              <View style={[gaya.titik, { opacity: 1 }]} />
              <Text style={gaya.legendaTeks}>Rahinan</Text>
            </View>
          </ScrollView>
        </>
      )}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    kepala: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 10 },
    kepalaMendatar: { marginBottom: 4, minHeight: 42 },
    judulMendatar: { fontSize: t.fs(20) },
    judul: { color: w.fg, fontSize: t.fs(28), fontWeight: '700' },
    sakaBaris: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
    saka: { color: w.abu, fontSize: 13 },
    lencana: { fontSize: 11, color: w.amber, borderWidth: 1, borderColor: w.amber, borderRadius: 6, paddingHorizontal: 5 },
    navBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    grid: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: w.garis2, marginHorizontal: 4 },
    kolomLabel: { width: 44 },
    kolom: { flex: 1, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: w.garis2 },
    selKepala: {
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 2,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: w.garis2,
    },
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
    angkaWadah: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    hariIni: { backgroundColor: w.fg },
    dipilih: { borderWidth: 1.5, borderColor: w.amber },
    angka: { color: w.fg, fontSize: 17, fontVariant: ['tabular-nums'] },
    bulat: { position: 'absolute', right: -3, top: -1, width: 8, height: 8, borderRadius: 4 },
    titik: { width: 4, height: 4, borderRadius: 2, backgroundColor: w.merah, marginTop: 2 },
    panel: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
    panelJudul: { color: w.fg, fontSize: t.fs(16), fontWeight: '700' },
    panelSub: { color: w.abu, fontSize: t.fs(13) },
    rahinan: { color: w.fg, fontSize: t.fs(14) },
    perk: { color: w.amber, fontSize: 11 },
    kosong: { color: w.abuGelap, fontSize: t.fs(13) },
    aksi: { flexDirection: 'row', gap: 8, marginTop: 8 },
    tombol: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: w.amber },
    tombolTeks: { color: w.amber, fontSize: t.fs(13), fontWeight: '600' },
    legenda: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
    bulatLegenda: { width: 8, height: 8, borderRadius: 4 },
    legendaTeks: { color: w.abu, fontSize: 11, marginRight: 6 },
  });
};
