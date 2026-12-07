import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKalender } from '@/state/kalender';
import { warna } from '@/tema';
import { IkonBulan, IkonCari, IkonHariIni, IkonPengaturan } from './Ikon';

type Tab = { href: '/' | '/bulan' | '/cari' | '/pengaturan'; label: string };
const TAB: Tab[] = [
  { href: '/', label: 'Hari ini' },
  { href: '/bulan', label: 'Bulan' },
  { href: '/cari', label: 'Cari' },
  { href: '/pengaturan', label: 'Pengaturan' },
];

/**
 * Dock 4 tab tetap. Tab aktif menyala kuning tanpa garis bawah.
 * Hari ini: dari layar/tanggal lain = pulang ke beranda hari ini; sudah di beranda hari ini = ganti 3 <-> 10 ring.
 */
export function Dock() {
  const path = usePathname();
  const { geser, setGeser, ring, setRing } = useKalender();
  const bawah = useSafeAreaInsets().bottom;

  const tekan = (t: Tab) => {
    if (t.href === '/') {
      if (path === '/' && geser === 0) setRing(ring === '3' ? '10' : '3');
      else {
        setGeser(0);
        if (path !== '/') router.navigate('/');
      }
      return;
    }
    if (path !== t.href) router.navigate(t.href);
  };

  return (
    <View style={[gaya.luar, { paddingBottom: Math.max(bawah, 10) }]}>
      <View style={gaya.dock} accessibilityRole="tablist">
        {TAB.map((t) => {
          const aktif = path === t.href;
          const c = aktif ? warna.amber : warna.fg;
          return (
            <Pressable
              key={t.href}
              onPress={() => tekan(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: aktif }}
              accessibilityLabel={t.href === '/' && aktif ? `Hari ini, mode ${ring} ring` : t.label}
              style={({ pressed }) => [gaya.tab, pressed && { opacity: 0.6 }]}
              hitSlop={4}
            >
              {t.href === '/' && <IkonHariIni warna={c} sepuluh={ring === '10'} />}
              {t.href === '/bulan' && <IkonBulan warna={c} />}
              {t.href === '/cari' && <IkonCari warna={c} />}
              {t.href === '/pengaturan' && <IkonPengaturan warna={c} />}
              <Text style={[gaya.label, { color: c }]} numberOfLines={1}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const gaya = StyleSheet.create({
  luar: { backgroundColor: warna.bg, paddingHorizontal: 10, paddingTop: 4 },
  dock: {
    flexDirection: 'row',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: warna.garis2,
    backgroundColor: '#0B0B0C',
    paddingVertical: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 6, minHeight: 48 },
  label: { fontSize: 12, fontWeight: '500' },
});
