import { router, usePathname } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonBulan, IkonCari, IkonHariIni, IkonPengaturan } from './Ikon';
import { tr } from '@/bahasa';
import { usePengaturan } from '@/state/pengaturan';
import { DenyutTab, GelembungKalender } from './PetunjukKalender';

const KUNCI_PETUNJUK = 'kb-hint-kalender';

type Kunci = 'kal' | 'cari' | 'atur';
const TAB: { k: Kunci; label: string }[] = [
  { k: 'cari', label: 'Cari' },
  { k: 'kal', label: 'Kalender' },
  { k: 'atur', label: 'Pengaturan' },
];

/**
 * Dock 3 tab tetap: Cari (kiri), Kalender (tengah), Pengaturan (kanan). Tab aktif menyala kuning tanpa garis bawah.
 * Kalender: dari layar/panel lain = pulang ke mode kalender terakhir (ring atau bulan);
 * sudah di kalender = ganti ring <-> bulan; tanggal pilihan tetap (ke hari ini lewat tombol di samping penanggal).
 * Ikonnya ikut mode: titik = 3 ring, tiga lingkaran = 10 ring, kotak kalender = bulan. 3 <-> 10 ring lewat ketuk ring.
 * Cari & Pengaturan membuka panel mengambang di atas dock (ketuk lagi untuk menutup).
 */
export function Dock() {
  const path = usePathname();
  const { ring, panel, setPanel, menu, setMenu, tambah, setTambah } = useKalender();
  const bawah = useSafeAreaInsets().bottom;
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const mendatar = useMendatar();

  // Mode kalender terakhir yang dibuka, supaya tab Kalender pulang ke sana.
  const modeKal = useRef<'ring' | 'bulan'>('ring');
  if (path === '/') modeKal.current = 'ring';
  else if (path === '/bulan') modeKal.current = 'bulan';
  const ikonBulan = modeKal.current === 'bulan';

  // Petunjuk tab Kalender: denyut + gelembung sampai pengguna mencoba ganti Ring <-> Bulan sekali
  // (muncul lagi lewat Pengaturan > Tampilkan ulang petunjuk gerakan).
  const { petunjukUlang } = usePengaturan();
  const [perluPetunjuk, setPerluPetunjuk] = useState(false);
  useEffect(() => {
    let batal = false;
    AsyncStorage.getItem(KUNCI_PETUNJUK)
      .then((v) => !batal && setPerluPetunjuk(!v || +v < petunjukUlang))
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [petunjukUlang]);
  const sudahDicoba = () => {
    if (!perluPetunjuk) return;
    setPerluPetunjuk(false);
    AsyncStorage.setItem(KUNCI_PETUNJUK, String(Date.now())).catch(() => {});
  };

  const aktifKunci: Kunci = panel === 'cari' ? 'cari' : panel === 'atur' ? 'atur' : 'kal';

  const tekan = (k: Kunci) => {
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
      // Tanggal pilihan dipertahankan; kembali ke hari ini lewat tombol di samping penanggal.
      router.navigate(modeKal.current === 'bulan' ? '/bulan' : '/');
      return;
    }
    if (adaPanel) return; // panel Cari/Pengaturan cukup ditutup
    sudahDicoba();
    if (path === '/') {
      // Ring ke mode bulan membuka bulan dari tanggal yang sedang dilihat (bukan reset ke hari ini).
      router.navigate('/bulan');
      return;
    }
    // Dari mode bulan: ring membuka tanggal yang sedang dipilih di bulan (bukan kembali ke hari ini).
    router.navigate('/');
  };

  // Disembunyikan selama panel +, menu ☰, Cari atau Pengaturan terbuka (dulu menutupi baris terakhir panel +).
  const tampilPetunjuk = perluPetunjuk && panel === null && !menu && !tambah && (path === '/' || path === '/bulan');

  return (
    <View style={[gaya.luar, { paddingBottom: Math.max(bawah, mendatar ? 4 : 10) }]}>
      <View style={[gaya.dock, mendatar && gaya.dockMendatar]} accessibilityRole="tablist">
        {TAB.map((tab) => {
          const aktif = aktifKunci === tab.k;
          const c = aktif ? w.amber : w.fg;
          return (
            <Pressable
              key={tab.k}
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
              style={({ pressed }) => [gaya.tab, mendatar && gaya.tabMendatar, pressed && { opacity: 0.6 }]}
              hitSlop={4}
            >
              {tab.k === 'kal' && tampilPetunjuk && <DenyutTab />}
              {tab.k === 'kal' && (ikonBulan ? <IkonBulan warna={c} /> : <IkonHariIni warna={c} sepuluh={ring === '10'} />)}
              {tab.k === 'cari' && <IkonCari warna={c} />}
              {tab.k === 'atur' && <IkonPengaturan warna={c} />}
              <Text
                style={[gaya.label, mendatar && gaya.labelMendatar, { color: c }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {tr(tab.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {/* Dirender SETELAH dock (+ zIndex) supaya gelembung di atas dock, bukan tertutup dock (temuan iPhone 16 Des). */}
      {tampilPetunjuk && <GelembungKalender />}
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    luar: { backgroundColor: 'transparent', paddingHorizontal: 10, paddingTop: 4 },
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
    tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 6, minHeight: 48 },
    dockMendatar: { paddingVertical: 2 },
    // Mendatar: label tetap di bawah ikon seperti tegak (dulu di samping ikon dan bisa keluar dari dock), lebih rapat.
    tabMendatar: { gap: 1, minHeight: 0, paddingVertical: 1, paddingHorizontal: 2 },
    label: { fontSize: Math.min(t.fs(12), 13), fontWeight: '500', maxWidth: '100%' },
    labelMendatar: { fontSize: Math.min(t.fs(11), 12) },
  });
};
