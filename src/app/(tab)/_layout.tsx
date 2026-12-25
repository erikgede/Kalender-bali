import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { Animated, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useMasukLayar } from '@/gerak-layar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dock } from '@/komponen/Dock';
import { MenuSamping } from '@/komponen/MenuSamping';
import { PanelCari } from '@/komponen/PanelCari';
import { PanelPengaturan } from '@/komponen/PanelPengaturan';
import { PanelTambah } from '@/komponen/PanelTambah';
import { useKalender } from '@/state/kalender';
import { GerakPutar } from '@/komponen/GerakPutar';
import { TINGGI_DOCK_MENDATAR, useTataLetak } from '@/tata-letak';
import { useTema } from '@/tema';
import { KonteksPanel } from '@/komponen/ui';
import { TINGGI_ATAS, useTombolHariIniDock } from '@/komponen/BilahAtas';
import { LapisBola, hentikanBola } from '@/komponen/BolaPeraga';
import { tr } from '@/bahasa';
import { AjakanIzin, useAjakanIzin } from '@/pengingat/AjakanIzin';

export default function TataLetakTab() {
  const { panel, setPanel, menu, tambah, setTambah } = useKalender();
  const { w } = useTema();
  const { top: atas, bottom: bawah } = useSafeAreaInsets();
  const { mendatar, kiri, tepiKanan } = useTataLetak();
  // Mendatar: panel, daftar dan dock berada di kolom kanan; ring/grid di kolom kiri tidak pernah tertutup.
  const kolomKanan = mendatar ? { left: kiri, right: tepiKanan - 8, bottom: TINGGI_DOCK_MENDATAR + bawah } : null;
  // Kembali dari layar fitur (mis. Tentang lewat logo): beranda/bulan masuk dari kiri seperti demo.
  const masuk = useMasukLayar(null);
  // HP tegak: Cari, Pengaturan, Tambah = satu sistem panel mengambang dengan segitiga ke tombol asal (redesain 18 Des).
  // Posisi ujung dihitung dari tata letak dock (3 tab sama lebar) dan bilah atas (+ di kanan), dalam koordinat wadah panel.
  const { width: L } = useWindowDimensions();
  const lebarPanel = Math.min(L, 560);
  const kiriPanel = (L - lebarPanel) / 2;
  const lebarDock = Math.min(L - 20, 640);
  const kiriDock = (L - lebarDock) / 2 + 1;
  const tengahTab = (i: number) => kiriDock + ((lebarDock - 2) * (2 * i + 1)) / 8 - kiriPanel;
  const xTambah = L - 14 - 24 - kiriPanel;
  const redup = (tutup: () => void) =>
    !mendatar && (
      <Pressable
        // Warna redup digambar oleh panel (Lembar) supaya memudar bersamanya; ini hanya area ketuk untuk menutup.
        style={StyleSheet.absoluteFill}
        onPress={tutup}
        accessibilityLabel={tr('Tutup')}
        accessibilityRole="button"
      />
    );
  const tombolHariIni = useTombolHariIniDock();
  const ajakan = useAjakanIzin();
  return (
    <View
      style={[gaya.akar, { backgroundColor: w.bg }]}
      // Ketukan/geseran pengguna di mana saja menghentikan bola peraga (tanpa menangkap sentuhannya).
      onStartShouldSetResponderCapture={() => (hentikanBola(), false)}
      onMoveShouldSetResponderCapture={() => (hentikanBola(), false)}
    >
      <View style={gaya.akar}>
        <Tabs style={gaya.akar}>
          <View style={gaya.akar}>
            <Animated.View style={[gaya.akar, masuk]}>
              <TabSlot style={gaya.akar} />
            </Animated.View>
            {/* Panel Cari / Pengaturan: HP tegak = panel mengambang di bawah bilah atas, segitiga menunjuk tab dock; mendatar = kolom kanan. */}
            {panel && redup(() => setPanel(null))}
            {panel && (
              <View
                style={[StyleSheet.absoluteFill, mendatar ? [gaya.panelMendatar, kolomKanan] : { top: atas + TINGGI_ATAS }, { alignItems: 'center' }]}
                pointerEvents="box-none"
              >
                <View style={gaya.panelLebar} pointerEvents="box-none">
                  <KonteksPanel.Provider value={mendatar ? {} : { x: tengahTab(panel === 'cari' ? 1 : 3) }}>
                    {panel === 'cari' ? <PanelCari tutup={() => setPanel(null)} /> : <PanelPengaturan tutup={() => setPanel(null)} />}
                  </KonteksPanel.Provider>
                </View>
              </View>
            )}
            {/* Panel +: HP tegak = turun dari tombol + (segitiga di atas); mendatar = mengambang di atas dock. */}
            {tambah && !panel && redup(() => setTambah(false))}
            {tambah && !panel && (
              <View
                style={[StyleSheet.absoluteFill, kolomKanan, !mendatar && { top: atas + TINGGI_ATAS - 8 }, { alignItems: 'center' }]}
                pointerEvents="box-none"
              >
                <View style={gaya.panelLebar} pointerEvents="box-none">
                  <KonteksPanel.Provider value={mendatar ? {} : { x: xTambah, dariAtas: true }}>
                    <PanelTambah tutup={() => setTambah(false)} />
                  </KonteksPanel.Provider>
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
          <GerakPutar mendatar={mendatar} style={mendatar ? [gaya.dockMendatar, { left: kiri, right: tepiKanan - 10 }] : undefined}>
            {/* Dock selalu paling atas & tidak diredupkan (pemilik 21 Des): panel yang ditutup ke bawah lewat di
                belakangnya, layar redup menerus sampai bawah tanpa garis potong. Sisi kosong di samping dock tembus ketuk. */}
            <View pointerEvents="box-none">
              <Dock />
            </View>
          </GerakPutar>
        </Tabs>
      </View>
      {/* Bola peraga petunjuk gerakan (pemilik 20 Des): di atas beranda/mode bulan dan dock. */}
      <LapisBola lain={!!tombolHariIni?.lain} tahan={ajakan.tampil} />
      {menu && <MenuSamping />}
      {ajakan.tampil && <AjakanIzin tutup={ajakan.tutup} />}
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
