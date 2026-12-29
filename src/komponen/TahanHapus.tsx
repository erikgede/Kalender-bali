import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { tr } from '@/bahasa';
import { LAMA_TAHAN_HAPUS } from '@/gerak';
import { useTema } from '@/tema';

/**
 * Tombol "Hapus" merah yang harus ditahan (pemilik 29 Des): warna merah mengisi dari kiri selama ditahan, penuh = terhapus.
 * Dilepas lebih awal = isian surut dan muncul petunjuk "Tahan untuk menghapus".
 * Pembaca layar: aksi ketuk ganda langsung menghapus (tidak bisa menahan), hapusnya tetap bisa diurungkan.
 */
export function TahanHapus({ nama, hapus }: { nama: string; hapus: () => void }) {
  const t = useTema();
  const w = t.w;
  const isi = useRef(new Animated.Value(0)).current;
  const [lebar, setLebar] = useState(0);
  const [petunjuk, setPetunjuk] = useState(false);
  const selesai = useRef(false);
  const waktu = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hapusRef = useRef(hapus);
  hapusRef.current = hapus;
  const berhenti = () => {
    if (waktu.current) clearTimeout(waktu.current);
    waktu.current = null;
  };
  useEffect(() => berhenti, []);
  const mulai = () => {
    if (selesai.current) return;
    berhenti();
    // Isian tetap tampil walau animasi dimatikan: ini penanda berapa lama lagi harus ditahan, bukan hiasan.
    Animated.timing(isi, { toValue: 1, duration: LAMA_TAHAN_HAPUS, easing: Easing.linear, useNativeDriver: false }).start();
    waktu.current = setTimeout(() => {
      selesai.current = true;
      waktu.current = null;
      hapusRef.current();
    }, LAMA_TAHAN_HAPUS);
  };
  const lepas = () => {
    if (selesai.current || !waktu.current) return;
    berhenti();
    setPetunjuk(true);
    Animated.timing(isi, { toValue: 0, duration: t.gerak ? 180 : 0, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };
  const teks = (warna: string) => (
    <Text numberOfLines={1} style={{ color: warna, fontSize: t.fs(14), fontWeight: '600' }}>
      {tr('Hapus')}
    </Text>
  );
  return (
    <View style={gaya.baris}>
      <Text style={{ flex: 1, color: w.abu, fontSize: t.fs(12.5), textAlign: 'right' }} accessibilityLiveRegion="polite">
        {petunjuk ? tr('Tahan untuk menghapus') : ''}
      </Text>
      <Pressable
        onPressIn={mulai}
        onPressOut={lepas}
        // Menahan lama di web tidak membuka menu atau memilih teks.
        {...(Platform.OS === 'web' ? ({ onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault() } as object) : {})}
        onLayout={(e) => setLebar(e.nativeEvent.layout.width)}
        hitSlop={6}
        pressRetentionOffset={30}
        accessibilityRole="button"
        accessibilityLabel={`${tr('Hapus')} ${nama}`}
        accessibilityHint={tr('Tahan untuk menghapus')}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => {
          if (selesai.current) return;
          selesai.current = true;
          hapusRef.current();
        }}
        style={[gaya.tombol, { borderColor: w.merah }]}
      >
        {teks(w.minggu)}
        {/* Lapisan merah berisi tulisan ivory yang sama, dibuka dari kiri. */}
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[gaya.isian, { backgroundColor: w.merah, width: isi.interpolate({ inputRange: [0, 1], outputRange: [0, lebar] }) }]}
        >
          <View style={[gaya.tengah, { width: Math.max(0, lebar - 2) }]}>{teks('#F5F1E8')}</View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const gaya = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tombol: {
    minHeight: 40,
    minWidth: 96,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    userSelect: 'none',
  } as object,
  isian: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  tengah: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
