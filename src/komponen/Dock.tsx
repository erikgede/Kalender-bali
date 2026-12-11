import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useGaya, useTema, type Tema } from '@/tema';
import { IkonBulan, IkonCari, IkonHariIni, IkonPengaturan } from './Ikon';
import { tr } from '@/bahasa';

type Kunci = 'hari' | 'bulan' | 'cari' | 'atur';
const TAB: { k: Kunci; label: string }[] = [
  { k: 'hari', label: 'Hari ini' },
  { k: 'bulan', label: 'Bulan' },
  { k: 'cari', label: 'Cari' },
  { k: 'atur', label: 'Pengaturan' },
];

/**
 * Dock 4 tab tetap. Tab aktif menyala kuning tanpa garis bawah.
 * Hari ini: dari layar/panel/tanggal lain = pulang ke beranda hari ini; sudah di beranda hari ini = ganti 3 <-> 10 ring.
 * Cari & Pengaturan membuka panel mengambang di atas dock (ketuk lagi untuk menutup).
 */
export function Dock() {
  const path = usePathname();
  const { geser, setGeser, ring, setRing, panel, setPanel, setMenu, setTambah } = useKalender();
  const bawah = useSafeAreaInsets().bottom;
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const mendatar = useMendatar();

  const aktifKunci: Kunci = panel === 'cari' ? 'cari' : panel === 'atur' ? 'atur' : path === '/bulan' ? 'bulan' : 'hari';

  const tekan = (k: Kunci) => {
    setMenu(false);
    setTambah(false);
    if (k === 'cari' || k === 'atur') {
      setPanel(panel === k ? null : k);
      return;
    }
    const adaPanel = panel !== null;
    setPanel(null);
    if (k === 'hari') {
      if (path === '/' && geser === 0 && !adaPanel) setRing(ring === '3' ? '10' : '3');
      else {
        setGeser(0);
        if (path !== '/') router.navigate('/');
      }
      return;
    }
    if (path !== '/bulan') router.navigate('/bulan');
  };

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
              accessibilityLabel={tab.k === 'hari' && aktif ? tr('Hari ini, mode {n} ring', { n: ring }) : tr(tab.label)}
              style={({ pressed }) => [gaya.tab, mendatar && gaya.tabMendatar, pressed && { opacity: 0.6 }]}
              hitSlop={4}
            >
              {tab.k === 'hari' && <IkonHariIni warna={c} sepuluh={ring === '10'} />}
              {tab.k === 'bulan' && <IkonBulan warna={c} />}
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
