import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tr } from '@/bahasa';
import { IkonGaris, PATH } from '@/komponen/Ikon';
import { Tombol } from '@/komponen/ui';
import { mintaIzin } from '@/sandya/jadwal';
import { usePengaturan } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';
import { pengingatTersedia, statusIzin } from './jadwal';
import { adaKategoriNyala } from './rencana';

const KUNCI_AJAK = 'kb-ajak-notif';
/** Beranda terlihat dulu (animasi ring ~0,9 dtk) sebelum ajakan muncul. */
const JEDA = 1200;

/**
 * Ajakan izin notifikasi, sekali saja, saat aplikasi pertama dibuka (pemilik 25 Des). Sakelar pengingat menyala
 * sejak dipasang, tetapi tanpa izin HP tidak ada yang sampai. Tidak muncul bila izin sudah diberikan/ditolak
 * atau semua kategori pengingat dimatikan.
 */
export function useAjakanIzin() {
  const p = usePengaturan();
  const [tampil, setTampil] = useState(false);
  const kategoriNyala = useRef(true);
  kategoriNyala.current = adaKategoriNyala(p);
  useEffect(() => {
    if (!pengingatTersedia) return;
    let batal = false;
    const j = setTimeout(async () => {
      try {
        if (!kategoriNyala.current || (await AsyncStorage.getItem(KUNCI_AJAK))) return;
        if ((await statusIzin()) === 'belum' && !batal) setTampil(true);
      } catch {
        // Status tidak terbaca: ajakan dilewati, izin tetap bisa diminta di Pengaturan.
      }
    }, JEDA);
    return () => {
      batal = true;
      clearTimeout(j);
    };
  }, []);
  const tutup = () => {
    AsyncStorage.setItem(KUNCI_AJAK, '1').catch(() => {});
    setTampil(false);
  };
  return { tampil, tutup };
}

/**
 * iPhone: hanya satu tombol "Lanjutkan" yang membuka dialog izin iOS. App Review (5.1.1(iv)) menolak layar pembuka
 * dengan tombol "Nanti saja" atau "Izinkan"; menolak tetap bisa di dialog iOS. Android: boleh dilewati.
 */
export function AjakanIzin({ tutup }: { tutup: () => void }) {
  const t = useTema();
  const g = useGaya(buatGaya);
  const { bottom } = useSafeAreaInsets();
  const iphone = Platform.OS === 'ios';
  const [sibuk, setSibuk] = useState(false);
  const muncul = useRef(new Animated.Value(t.gerak ? 0 : 1)).current;

  useEffect(() => {
    if (t.gerak)
      Animated.timing(muncul, { toValue: 1, duration: 240, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
    const b = BackHandler.addEventListener('hardwareBackPress', () => {
      tutup();
      return true;
    });
    return () => b.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const izinkan = async () => {
    setSibuk(true);
    await mintaIzin().catch(() => {});
    tutup();
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Latar menahan ketukan ke beranda; ajakan hanya ditutup lewat tombolnya. */}
      <Animated.View style={[StyleSheet.absoluteFill, g.redup, { opacity: muncul }]} onStartShouldSetResponder={() => true} />
      <Animated.View
        accessibilityViewIsModal
        style={[
          g.lembar,
          { bottom: bottom + 16, opacity: muncul },
          { transform: [{ translateY: muncul.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] },
        ]}
      >
        <View style={g.lencana}>
          <IkonGaris d={PATH.lonceng} warna={t.terang ? t.w.fg : t.w.amber} ukuran={28} />
        </View>
        <Text style={g.judul} accessibilityRole="header">
          {tr('Supaya rahinan tidak terlewat')}
        </Text>
        <Text style={g.isi}>
          {tr('Izinkan notifikasi agar pengingat rahinan, otonan, dan libur nasional sampai di HP Anda. Jenis dan waktunya bisa diubah di Pengaturan.')}
        </Text>
        <View style={g.tombol}>
          <Tombol utama teks={iphone ? 'Lanjutkan' : 'Izinkan notifikasi'} onPress={izinkan} nonaktif={sibuk} />
          {!iphone && <Tombol teks="Nanti saja" onPress={tutup} nonaktif={sibuk} />}
        </View>
      </Animated.View>
    </View>
  );
}

const buatGaya = (t: Tema) =>
  StyleSheet.create({
    redup: { backgroundColor: 'rgba(0,0,0,0.55)' },
    lembar: {
      position: 'absolute',
      left: 12,
      right: 12,
      maxWidth: 560,
      marginHorizontal: 'auto',
      borderRadius: 24,
      padding: 20,
      backgroundColor: t.w.bg,
      borderWidth: 1,
      borderColor: t.w.garis3,
    },
    lencana: {
      width: 52,
      height: 52,
      borderRadius: 14,
      backgroundColor: t.terang ? t.w.garis : t.w.garis2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    judul: { color: t.w.fg, fontSize: t.fs(22), fontWeight: '700', marginTop: 14 },
    isi: { color: t.w.fg2, fontSize: t.fs(15), lineHeight: t.fs(22), marginTop: 8 },
    tombol: { marginTop: 18, gap: 10 },
  });
