import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dock } from '@/komponen/Dock';
import { MenuSamping } from '@/komponen/MenuSamping';
import { PanelCari } from '@/komponen/PanelCari';
import { PanelPengaturan } from '@/komponen/PanelPengaturan';
import { PanelTambah } from '@/komponen/PanelTambah';
import { useKalender } from '@/state/kalender';
import { useMendatar } from '@/tata-letak';
import { useTema } from '@/tema';

export default function TataLetakTab() {
  const { panel, setPanel, menu, tambah, setTambah } = useKalender();
  const { w } = useTema();
  const atas = useSafeAreaInsets().top;
  const mendatar = useMendatar();
  return (
    <View style={[gaya.akar, { backgroundColor: w.bg }]}>
      <Tabs style={gaya.akar}>
        <View style={gaya.akar}>
          <TabSlot style={gaya.akar} />
          {/* Panel Cari / Pengaturan mengambang di atas dock; layar di belakang tidak bergeser. */}
          {panel && (
            <View
              style={[StyleSheet.absoluteFill, mendatar ? gaya.panelMendatar : { top: atas + 150 }, { alignItems: 'center' }]}
              pointerEvents="box-none"
            >
              <View style={gaya.panelLebar} pointerEvents="box-none">
              {panel === 'cari' ? <PanelCari tutup={() => setPanel(null)} /> : <PanelPengaturan tutup={() => setPanel(null)} />}
              </View>
            </View>
          )}
        </View>
        {/* Pemicu tersembunyi untuk mendaftarkan rute; tampilan dock ada di <Dock />. */}
        <TabList style={gaya.sembunyi}>
          <TabTrigger name="index" href="/" />
          <TabTrigger name="bulan" href="/bulan" />
        </TabList>
        <Dock />
      </Tabs>
      {tambah && (
        <>
          <Pressable style={[StyleSheet.absoluteFill, gaya.redup]} onPress={() => setTambah(false)} accessibilityLabel="Tutup" />
          <PanelTambah tutup={() => setTambah(false)} />
        </>
      )}
      {menu && <MenuSamping />}
    </View>
  );
}

const gaya = StyleSheet.create({
  akar: { flex: 1 },
  sembunyi: { display: 'none' },
  panelMendatar: { top: 6 },
  panelLebar: { flex: 1, width: '100%', maxWidth: 560 },
  redup: { backgroundColor: 'rgba(0,0,0,0.5)' },
});
