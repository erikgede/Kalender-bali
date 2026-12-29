import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, View, useWindowDimensions, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { useGetar } from '@/getar';
import { LAMA_PEGAS_SAKELAR, LAMA_PIPIH, PIPIH, pegas } from '@/gerak';
import { IkonBulan, IkonCari, IkonHariIni, IkonPengaturan } from './Ikon';
import { tr } from '@/bahasa';
import { KembaliHariIni, useTombolHariIniDock } from './BilahAtas';

type Kunci = 'kal' | 'cari' | 'atur' | 'kembali';

/**
 * Skala dock menurut lebar layar (pemilik 20 Des): ukuran dirancang di iPhone lebar 390. Di HP Android yang
 * sempit (~360) atau dengan zoom tampilan besar, ikon tetap ukuran tetap sehingga terlihat terlalu besar; kini
 * ikut mengecil/membesar sebanding, dengan batas supaya tetap mudah diketuk dan tidak raksasa di tablet.
 */
/** Kotak dock di layar (koordinat jendela), untuk lubang terang di layar redup daftar kartu rahinan (pemilik 21 Des). */
let kotak: { x: number; y: number; w: number; h: number; r: number } | null = null;
export const kotakDock = () => kotak;

export function skalaDock(lebar: number) {
  return Math.min(1.1, Math.max(0.82, lebar / 390));
}
const TAB: { k: Kunci; label: string }[] = [
  { k: 'kembali', label: 'Kembali ke hari ini' },
  { k: 'cari', label: 'Cari' },
  { k: 'kal', label: 'Kalender' },
  { k: 'atur', label: 'Pengaturan' },
];

/**
 * Dock = navigasi, 4 simbol tanpa teks (pemilik 20 Des, simbol +15%): ↩ kembali ke hari ini | Cari | sakelar
 * Ring/Kalender | Pengaturan. Selalu aktif di semua mode, juga saat pop-out tanggal terbuka (tidak diredupkan).
 * ↩: samar saat melihat hari ini, bulatan kuning saat tanggal/bulan lain (posisi tetap, dock tidak bergeser).
 * Kalender: dari layar/panel lain = pulang ke mode kalender terakhir (ring atau bulan);
 * sudah di kalender = ganti ring <-> bulan; tanggal pilihan tetap.
 * Tab Kalender berbentuk sakelar (sama dengan Saklar di Pengaturan): kenop kiri = Ring, kanan = mode bulan, ikon di
 * dalam kenop, ikon mode lain samar di sisi kosong jalur. Jalur kuning (Ring) atau ivory/hitam (Kalender),
 * juga saat Cari/Pengaturan terbuka (pemilik 21 Des; dulu abu-abu).
 * Cari & Pengaturan membuka panel mengambang di atas dock (ketuk lagi untuk menutup).
 */
const PEGAS_SAKELAR = pegas(0.35, 0.3);

export function Dock() {
  const path = usePathname();
  const { ring, panel, setPanel, setMenu, setTambah, tutupPopout } = useKalender();
  const bawah = useSafeAreaInsets().bottom;
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const mendatar = useMendatar();
  const { width: lebar } = useWindowDimensions();
  // Mendatar: dock di kolom kanan, ukuran kecilnya sendiri (tidak diskala).
  const k = mendatar ? 1 : skalaDock(Math.min(lebar, 640 + 20));

  // Mode kalender terakhir yang dibuka, supaya tab Kalender pulang ke sana.
  const modeKal = useRef<'ring' | 'bulan'>('ring');
  if (path === '/') modeKal.current = 'ring';
  else if (path === '/bulan') modeKal.current = 'bulan';
  const ikonBulan = modeKal.current === 'bulan';

  const aktifKunci: Kunci = panel === 'cari' ? 'cari' : panel === 'atur' ? 'atur' : 'kal';

  // Ketukan sakelar (pemilik 29 Des): sakelar memipih ke 95%, mode & ikon langsung berganti di titik itu,
  // lalu sakelar kembali seperti pegas 800 ms. Kenop tidak lagi meluncur.
  const getar = useGetar();
  const pipih = useRef(new Animated.Value(1)).current;
  const tunda = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (tunda.current) clearTimeout(tunda.current);
    },
    [],
  );
  const picu = (sesudah?: () => void) => {
    if (tunda.current) clearTimeout(tunda.current);
    tunda.current = null;
    getar('ketuk');
    if (!t.gerak) return sesudah?.();
    Animated.sequence([
      Animated.timing(pipih, { toValue: PIPIH, duration: LAMA_PIPIH, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(pipih, { toValue: 1, duration: LAMA_PEGAS_SAKELAR, easing: PEGAS_SAKELAR, useNativeDriver: true }),
    ]).start();
    tunda.current = setTimeout(() => {
      tunda.current = null;
      sesudah?.();
    }, LAMA_PIPIH);
  };

  const tombolHariIni = useTombolHariIniDock();
  const tekan = (k: Kunci) => {
    if (k === 'kembali') return;
    // Ketukan lain membatalkan pindah mode yang belum sempat jalan.
    if (tunda.current) clearTimeout(tunda.current);
    tunda.current = null;
    tutupPopout?.();
    setMenu(false);
    setTambah(false);
    if (k === 'cari' || k === 'atur') {
      setPanel(panel === k ? null : k);
      return;
    }
    const adaPanel = panel !== null;
    setPanel(null);
    const diKalender = path === '/' || path === '/bulan';
    if (!diKalender) {
      // Dari layar lain: pulang ke mode terakhir.
      // Tanggal pilihan dipertahankan; kembali ke hari ini lewat simbol ↩ di bawah tombol +.
      picu(() => router.navigate(modeKal.current === 'bulan' ? '/bulan' : '/'));
      return;
    }
    if (adaPanel) return picu(); // panel Cari/Pengaturan cukup ditutup
    if (path === '/') {
      // Ring ke mode bulan membuka bulan dari tanggal yang sedang dilihat (bukan reset ke hari ini).
      picu(() => router.navigate('/bulan'));
      return;
    }
    // Dari mode bulan: ring membuka tanggal yang sedang dipilih di bulan (bukan kembali ke hari ini).
    picu(() => router.navigate('/'));
  };

  // Geser jari di sakelar tetap bisa: ke kanan = mode bulan, ke kiri = mode ring (gerakannya sama dengan ketuk).
  const keMode = (m: 'ring' | 'bulan') => {
    tutupPopout?.();
    setMenu(false);
    setTambah(false);
    setPanel(null);
    picu(() => router.navigate(m === 'bulan' ? '/bulan' : '/'));
  };
  const keModeRef = useRef(keMode);
  keModeRef.current = keMode;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => {
        if (g.dx > 10) keModeRef.current('bulan');
        else if (g.dx < -10) keModeRef.current('ring');
      },
    }),
  ).current;

  const acuanDock = useRef<HostInstance>(null);
  return (
    <View pointerEvents="box-none" style={[gaya.luar, { paddingBottom: Math.max(bawah, mendatar ? 4 : 10) }]}>
      <View
        ref={acuanDock}
        onLayout={() =>
          acuanDock.current?.measureInWindow((x, y, lw, lh) => {
            if (lw > 0) kotak = { x, y, w: lw, h: lh, r: mendatar ? 30 : 30 * k };
          })
        }
        style={[gaya.dock, !mendatar && { paddingVertical: 8 * k, borderRadius: 30 * k }, mendatar && gaya.dockMendatar]}
        accessibilityRole="tablist"
      >
        {TAB.map((tab) => {
          const aktif = aktifKunci === tab.k;
          // Label mode Kalender (sakelar di kanan) memakai warna teks biasa, bukan kuning.
          const c = aktif && !(tab.k === 'kal' && ikonBulan) ? w.amber : w.fg;
          if (tab.k === 'kembali') {
            const diKal = (path === '/' || path === '/bulan') && !panel;
            return (
              <View key={tab.k} style={[gaya.selTab, { alignItems: 'center', justifyContent: 'center' }]}>
                <KembaliHariIni
                  lain={diKal && !!tombolHariIni?.lain}
                  kembali={() => tombolHariIni?.kembali()}
                  ukuran={mendatar ? 36 : Math.round(46 * k)}
                  ikon={mendatar ? 24 : Math.round(28 * k)}
                />
              </View>
            );
          }
          return (
            <View key={tab.k} style={gaya.selTab} {...(tab.k === 'kal' ? pan.panHandlers : {})}>
              <Pressable
                onPress={() => tekan(tab.k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: aktif }}
                accessibilityLabel={
                  tab.k === 'kal'
                    ? ikonBulan
                      ? tr('Kalender, mode bulan')
                      : tr('Kalender, mode {n} ring', { n: ring })
                    : tr(tab.label)
                }
                style={({ pressed }) => [
                  gaya.tab,
                  !mendatar && { minHeight: Math.round(48 * k) },
                  mendatar && gaya.tabMendatar,
                  pressed && { opacity: 0.6 },
                ]}
                hitSlop={4}
              >
                {tab.k === 'kal' && (
                  // Pemilik 21 Des: sakelar tetap berwarna walau Cari/Pengaturan terbuka (dock selalu terang).
                  <SakelarKalender bulan={ikonBulan} pipih={pipih} kecil={mendatar} skala={k} />
                )}
                {tab.k === 'cari' && <IkonCari warna={c} ukuran={mendatar ? 24 : Math.round(28 * k)} />}
                {tab.k === 'atur' && <IkonPengaturan warna={c} ukuran={mendatar ? 24 : Math.round(28 * k)} />}
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Sakelar Ring <-> Kalender di tengah dock. Kenop pindah sisi seketika (tanpa meluncur); geraknya hanya pipih + pegas. */
function SakelarKalender({
  bulan,
  pipih,
  kecil,
  skala = 1,
}: {
  bulan: boolean;
  pipih: Animated.Value;
  /** Mendatar: dock lebih rapat, sakelar diperkecil supaya tidak menyentuh tepi dock. */
  kecil: boolean;
  /** Skala dock menurut lebar layar (lihat skalaDock). */
  skala?: number;
}) {
  const t = useTema();
  const w = t.w;
  const ivory = '#F5F1E8';
  // Mode Kalender: jalur ivory + kenop hitam di tema gelap, jalur hitam + kenop ivory di tema terang.
  const jalur = !bulan ? w.amber : t.terang ? '#000000' : ivory;
  const kenop = !bulan || t.terang ? ivory : '#000000';
  // Di jalur kuning/ivory = hitam samar; di jalur hitam (Kalender, tema terang) = ivory samar.
  const hantu = bulan && t.terang ? 'rgba(245,241,232,0.28)' : 'rgba(0,0,0,0.2)';
  const ikon = bulan && !t.terang ? ivory : '#000000';
  return (
    <Animated.View
      style={[gayaSakelar.jalur, { backgroundColor: jalur, transform: [{ scale: kecil ? 0.8 : 1.15 * skala }, { scale: pipih }] }]}
    >
      {/* Ikon mode yang tidak dipilih, samar di sisi kosong jalur (pemilik 20 Des). */}
      <View pointerEvents="none" style={[gayaSakelar.hantu, { left: bulan ? 2 : 22 }]}>
        {bulan ? <IkonHariIni warna={hantu} ukuran={15} sepuluh={false} /> : <IkonBulan warna={hantu} ukuran={15} />}
      </View>
      <View style={[gayaSakelar.kenop, { backgroundColor: kenop, marginLeft: bulan ? 20 : 0 }]}>
        {bulan ? <IkonBulan warna={ikon} ukuran={15} /> : <IkonHariIni warna={ikon} ukuran={15} sepuluh={false} />}
      </View>
    </Animated.View>
  );
}

const gayaSakelar = StyleSheet.create({
  // 31 px x 1,15 (pemilik 20 Des: simbol dock +15%).
  jalur: {
    width: 51,
    height: 31,
    borderRadius: 16,
    padding: 2,
  },
  hantu: { position: 'absolute', top: 2, width: 27, height: 27, alignItems: 'center', justifyContent: 'center' },
  kenop: {
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    luar: {
      backgroundColor: 'transparent',
      paddingHorizontal: 10,
      paddingTop: 4,
    },
    dock: {
      flexDirection: 'row',
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      borderRadius: 30,
      borderWidth: 1,
      borderColor: w.garis2,
      backgroundColor: w.dock,
      paddingVertical: 8,
    },
    selTab: { flex: 1 },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    dockMendatar: { paddingVertical: 2 },
    tabMendatar: {
      gap: 1,
      minHeight: 0,
      paddingVertical: 1,
      paddingHorizontal: 2,
    },
  });
};
