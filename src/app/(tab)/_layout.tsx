import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { Animated, StyleSheet, View } from 'react-native';
import { useMasukLayar } from '@/gerak-layar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dock } from '@/komponen/Dock';
import { MenuSamping } from '@/komponen/MenuSamping';
import { PanelCari } from '@/komponen/PanelCari';
import { PanelPengaturan } from '@/komponen/PanelPengaturan';
import { PanelTambah } from '@/komponen/PanelTambah';
import { useKalender } from '@/state/kalender';
import { TINGGI_DOCK_MENDATAR, useTataLetak, useTransisiPutar } from '@/tata-letak';
import { useTema } from '@/tema';

export default function TataLetakTab() {
  const { panel, setPanel, menu, tambah, setTambah } = useKalender();
  const { w, gerak } = useTema();
  const { top: atas, bottom: bawah } = useSafeAreaInsets();
  const { mendatar, kiri, tepiKanan } = useTataLetak();
  // Mendatar: panel, daftar dan dock berada di kolom kanan; ring/grid di kolom kiri tidak pernah tertutup.
  const kolomKanan = mendatar ? { left: kiri, right: tepiKanan - 8, bottom: TINGGI_DOCK_MENDATAR + bawah } : null;
  // Kembali dari layar fitur (mis. Tentang lewat logo): beranda/bulan masuk dari kiri seperti demo.
  const masuk = useMasukLayar(null);
  // HP diputar: isi muncul pelan dengan tata letak baru (tanpa lompatan patah). Ikut sakelar Gerak.
  const putar = useTransisiPutar(mendatar, gerak);
  return (
    <View style={[gaya.akar, { backgroundColor: w.bg }]}>
      <Animated.View style={[gaya.akar, { opacity: putar }]}>
        <Tabs style={gaya.akar}>
          <View style={gaya.akar}>
            <Animated.View style={[gaya.akar, masuk]}>
              <TabSlot style={gaya.akar} />
            </Animated.View>
            {/* Panel Cari / Pengaturan mengambang di atas dock; layar di belakang tidak bergeser. */}
            {panel && (
              <View
                style={[StyleSheet.absoluteFill, mendatar ? [gaya.panelMendatar, kolomKanan] : { top: atas + 150 }, { alignItems: 'center' }]}
                pointerEvents="box-none"
              >
                <View style={gaya.panelLebar} pointerEvents="box-none">
                  {panel === 'cari' ? <PanelCari tutup={() => setPanel(null)} /> : <PanelPengaturan tutup={() => setPanel(null)} />}
                </View>
              </View>
            )}
            {/* Panel + juga mengambang di atas dock, sama seperti Cari dan Pengaturan (dock tetap terlihat). */}
            {tambah && !panel && (
              <View style={[StyleSheet.absoluteFill, kolomKanan, { alignItems: 'center' }]} pointerEvents="box-none">
                <View style={gaya.panelLebar} pointerEvents="box-none">
                  <PanelTambah tutup={() => setTambah(false)} />
                </View>
              </View>
            )}
          </View>
          {/* Pemicu tersembunyi untuk mendaftarkan rute; tampilan dock ada di <Dock />. */}
          <TabList style={gaya.sembunyi}>
            <TabTrigger name="index" href="/" />
            <TabTrigger name="bulan" href="/bulan" />
          </TabList>
          {/* Dock selalu di dalam pembungkus yang sama (hanya gayanya berganti), supaya tidak dibuat ulang saat diputar. */}
          <View style={mendatar ? [gaya.dockMendatar, { left: kiri, right: tepiKanan - 10 }] : undefined} pointerEvents="box-none">
            <Dock />
          </View>
        </Tabs>
      </Animated.View>
      {menu && <MenuSamping />}
    </View>
  );
}

const gaya = StyleSheet.create({
  akar: { flex: 1 },
  sembunyi: { display: 'none' },
  panelMendatar: { top: 6 },
  dockMendatar: { position: 'absolute', right: 0, bottom: 0 },
  panelLebar: { flex: 1, width: '100%', maxWidth: 560 },
});
