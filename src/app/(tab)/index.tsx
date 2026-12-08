import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
import { IkonPanah } from '@/komponen/Ikon';
import { Jam } from '@/komponen/Jam';
import { KartuRahinan } from '@/komponen/KartuRahinan';
import { Ring3 } from '@/komponen/Ring3';
import { Ring10 } from '@/komponen/Ring10';
import { hitungHari } from '@/mesin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { usePengaturan } from '@/state/pengaturan';
import { BIDANG, useGaya, useTema, type Tema } from '@/tema';

const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const RUANG_KARTU = 140;

export default function Beranda() {
  const { tanggal, geser, setGeser, ring, setRing } = useKalender();
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const atas = useSafeAreaInsets().top;
  const { width } = useWindowDimensions();
  const [tinggi, setTinggi] = useState(0);
  const [tahan, setTahan] = useState(false);
  const gerak = t.gerak;
  const { petunjukUlang } = usePengaturan();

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

  const h = useMemo(() => hitungHari(tanggal), [tanggal]);
  const sepuluh = ring === '10' || tahan;

  // Bidang ring diskalakan agar muat di lebar dan tinggi layar yang benar-benar terlihat.
  // Tegak: ring di atas, kartu di bawah. Mendatar (HP diputar): ring di kiri, kartu di kanan.
  const mendatar = useMendatar();
  const RUANG_WUKU = 18;
  const lebarMaks = mendatar ? width * 0.55 - 44 : Math.min(width, 520);
  const sisaTinggi = mendatar ? tinggi - 8 - RUANG_WUKU : tinggi - TINGGI_ATAS - RUANG_KARTU;
  const lebar = Math.max(160, tinggi ? Math.min(lebarMaks, (sisaTinggi * BIDANG.lebar) / BIDANG.tinggi) : lebarMaks);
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

  useEffect(() => {
    if (!sepuluh) setTahan(false);
  }, [sepuluh]);

  const purnama = h.sasih.purnama;
  const tilem = h.sasih.tilem;
  const titikRahinan = h.rahinan.filter((r) => r.jenis !== 'bulan');

  return (
    <View
      // touchAction: browser HP tidak ikut menggeser halaman ke samping saat jari menggeser hari.
      style={[gaya.akar, { paddingTop: atas }, Platform.OS === 'web' && ({ touchAction: 'pan-y' } as object)]}
      onLayout={(e: LayoutChangeEvent) => setTinggi(e.nativeEvent.layout.height - atas)}
      {...pan.panHandlers}
    >
      {mendatar ? (
        <View style={gaya.baris}>
          <View style={gaya.kolomRing}>
            <View style={{ width: mendatar ? lebar + 44 : width, height: BIDANG.tinggi * s, alignItems: 'center' }}>
              <View style={{ width: lebar, height: BIDANG.tinggi * s }}>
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
                      <Ring3
                        lebar={lebar}
                        saptawara={h.wewaran[6]}
                        pancawara={h.wewaran[4]}
                        triwara={h.wewaran[2]}
                        wuku={h.wuku}
                      />
                      <Jam skala={s} gerak={gerak} />
                    </>
                  )}

                  <View
                    pointerEvents="none"
                    style={[
                      gaya.tengah,
                      { left: (BIDANG.cx - 60) * s, top: (BIDANG.cy - 55) * s, width: 120 * s, height: 110 * s },
                    ]}
                  >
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
                        <View
                          key={r.nama}
                          style={{ width: 8 * s, height: 8 * s, borderRadius: 4 * s, backgroundColor: w.merah }}
                        />
                      ))}
                    </View>
                  </View>
                </Pressable>
              </View>

              {/* Di 10 ring, label wewaran memenuhi bagian bawah, jadi wuku ditulis lurus tepat di bawah bidang ring. */}
              {sepuluh && (
                <Text style={[gaya.wuku10, { top: BIDANG.tinggi * s + 4 }]} accessibilityLabel={`Wuku ${h.wuku}`}>
                  WUKU {h.wuku.toUpperCase()}
                </Text>
              )}

              <Pressable
                accessibilityLabel="Hari sebelumnya"
                onPress={() => gantiHari(-1)}
                style={[gaya.panah, { left: 0, top: (BIDANG.cy - 22) * s }]}
                hitSlop={8}
              >
                <IkonPanah warna={w.fg} arah="kiri" />
              </Pressable>
              <Pressable
                accessibilityLabel="Hari berikutnya"
                onPress={() => gantiHari(1)}
                style={[gaya.panah, { right: 0, top: (BIDANG.cy - 22) * s }]}
                hitSlop={8}
              >
                <IkonPanah warna={w.fg} arah="kanan" />
              </Pressable>
              {infoGeser && (
                <View pointerEvents="none" style={[gaya.infoGeser, { top: 70 * s }]}>
                  <Text style={gaya.infoGeserTeks}>‹ Geser untuk ganti hari ›</Text>
                </View>
              )}
            </View>
          </View>
          <View style={gaya.kolomKanan}>
            <BilahAtas />
            <View style={gaya.bawah}>
              <KartuRahinan hari={h} geser={geser} lompat={(k) => gantiHari(k)} />
              {geser !== 0 && (
                <Pressable onPress={() => setGeser(0)} style={gaya.keHariIni} accessibilityRole="button">
                  <Text style={gaya.teksHariIni}>Kembali ke hari ini</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      ) : (
        <>
          <BilahAtas />
          <View style={{ width: mendatar ? lebar + 44 : width, height: BIDANG.tinggi * s, alignItems: 'center' }}>
            <View style={{ width: lebar, height: BIDANG.tinggi * s }}>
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

                <View
                  pointerEvents="none"
                  style={[
                    gaya.tengah,
                    { left: (BIDANG.cx - 60) * s, top: (BIDANG.cy - 55) * s, width: 120 * s, height: 110 * s },
                  ]}
                >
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
                      <View key={r.nama} style={{ width: 8 * s, height: 8 * s, borderRadius: 4 * s, backgroundColor: w.merah }} />
                    ))}
                  </View>
                </View>
              </Pressable>
            </View>

            {/* Di 10 ring, label wewaran memenuhi bagian bawah, jadi wuku ditulis lurus tepat di bawah bidang ring. */}
            {sepuluh && (
              <Text style={[gaya.wuku10, { top: BIDANG.tinggi * s + 4 }]} accessibilityLabel={`Wuku ${h.wuku}`}>
                WUKU {h.wuku.toUpperCase()}
              </Text>
            )}

            <Pressable
              accessibilityLabel="Hari sebelumnya"
              onPress={() => gantiHari(-1)}
              style={[gaya.panah, { left: 0, top: (BIDANG.cy - 22) * s }]}
              hitSlop={8}
            >
              <IkonPanah warna={w.fg} arah="kiri" />
            </Pressable>
            <Pressable
              accessibilityLabel="Hari berikutnya"
              onPress={() => gantiHari(1)}
              style={[gaya.panah, { right: 0, top: (BIDANG.cy - 22) * s }]}
              hitSlop={8}
            >
              <IkonPanah warna={w.fg} arah="kanan" />
            </Pressable>
            {infoGeser && (
              <View pointerEvents="none" style={[gaya.infoGeser, { top: 70 * s }]}>
                <Text style={gaya.infoGeserTeks}>‹ Geser untuk ganti hari ›</Text>
              </View>
            )}
          </View>
          <View style={gaya.bawah}>
            <KartuRahinan hari={h} geser={geser} lompat={(k) => gantiHari(k)} />
            {geser !== 0 && (
              <Pressable onPress={() => setGeser(0)} style={gaya.keHariIni} accessibilityRole="button">
                <Text style={gaya.teksHariIni}>Kembali ke hari ini</Text>
              </Pressable>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    akar: { flex: 1, backgroundColor: w.bg },
    tengah: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
    bulan: { color: w.fg, lineHeight: undefined },
    tgl: { color: w.fg, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
    bulatBulan: { position: 'absolute', borderRadius: 99 },
    purnama: { backgroundColor: w.purnama, shadowColor: '#fff', shadowOpacity: 0.55, shadowRadius: 4 },
    tilem: { backgroundColor: w.tilem, shadowColor: w.tilem, shadowOpacity: 0.55, shadowRadius: 4 },
    titikBaris: { flexDirection: 'row', justifyContent: 'center', position: 'absolute', bottom: -6 },
    panah: { position: 'absolute', width: 22, height: 44, alignItems: 'center', justifyContent: 'center', opacity: 0.4 },
    infoGeser: {
      position: 'absolute',
      alignSelf: 'center',
      backgroundColor: 'rgba(28,28,30,0.92)',
      borderRadius: 99,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    infoGeserTeks: { color: w.amber, fontSize: t.fs(13), fontWeight: '600' },
    wuku10: {
      position: 'absolute',
      left: 0,
      right: 0,
      textAlign: 'center',
      color: w.fg2,
      fontSize: t.fs(12),
      fontWeight: '700',
      letterSpacing: 3,
    },
    bawah: { flex: 1, justifyContent: 'center', gap: 10 },
    baris: { flex: 1, flexDirection: 'row' },
    kolomRing: { justifyContent: 'center', alignItems: 'center', paddingLeft: 8, paddingBottom: 18 },
    kolomKanan: { flex: 1, paddingRight: 8 },
    keHariIni: {
      alignSelf: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 99,
      borderWidth: 1,
      borderColor: w.amber,
    },
    teksHariIni: { color: w.amber, fontSize: t.fs(13), fontWeight: '600' },
  });
};
