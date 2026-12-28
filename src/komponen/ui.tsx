import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { dariKunci, keKunci, type Tanggal } from '@/mesin';
import { useMendatar } from '@/tata-letak';
import { usePapanKetikWeb } from '@/papan-ketik-web';
import { useGaya, useTema, type Tema } from '@/tema';
import { tr } from '@/bahasa';
import { useGetar } from '@/getar';
import { TombolX } from './TombolX';
import Svg, { Path, Rect } from 'react-native-svg';

/* ---------- Teks ---------- */

export function JudulBagian({ children }: { children: string }) {
  const g = useGaya(gayaUi);
  return <Text style={g.judulBagian}>{tr(children).toUpperCase()}</Text>;
}

export function Catatan({ children }: { children: ReactNode }) {
  const g = useGaya(gayaUi);
  return (
    <View style={g.catatan}>
      <Text style={g.catatanTeks}>{typeof children === 'string' ? tr(children) : children}</Text>
    </View>
  );
}

/* ---------- Kelompok baris (gaya pengaturan iOS) ---------- */

export function Kelompok({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const g = useGaya(gayaUi);
  return <View style={[g.kelompok, style]}>{children}</View>;
}

interface PropsBaris {
  judul: string;
  sub?: string;
  kanan?: ReactNode;
  kiri?: ReactNode;
  onPress?: () => void;
  akhir?: boolean;
  chevron?: boolean;
  aksesLabel?: string;
}

export function Baris({ judul, sub, kanan, kiri, onPress, akhir, chevron, aksesLabel }: PropsBaris) {
  const g = useGaya(gayaUi);
  const t = useTema();
  const isi = (
    <>
      {kiri}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[g.barisJudul, sub ? g.barisJudulTebal : null]}>{tr(judul)}</Text>
        {sub ? <Text style={g.barisSub}>{tr(sub)}</Text> : null}
      </View>
      {kanan}
      {chevron && <Text style={{ color: t.w.abuGelap, fontSize: 20, marginLeft: 4 }}>›</Text>}
    </>
  );
  const gaya = [g.baris, !akhir && g.barisGaris];
  if (!onPress) return <View style={gaya}>{isi}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={aksesLabel ?? tr(judul)}
      style={({ pressed }) => [...gaya, pressed && { opacity: 0.6 }]}
    >
      {isi}
    </Pressable>
  );
}

/* ---------- Kontrol ---------- */

export function Segmen<T extends string>({
  pilihan,
  nilai,
  ubah,
  label,
  ringkas,
}: {
  pilihan: readonly T[];
  nilai: T;
  ubah: (v: T) => void;
  label?: (v: T) => string;
  /** Lebar mengikuti isi (untuk di kanan baris pengaturan). */
  ringkas?: boolean;
}) {
  const g = useGaya(gayaUi);
  const getar = useGetar();
  return (
    <View style={[g.segmen, ringkas && { flexShrink: 0 }]} accessibilityRole="tablist">
      {pilihan.map((p) => {
        const aktif = p === nilai;
        return (
          <Pressable
            key={p}
            onPress={() => {
              if (p !== nilai) getar('tik');
              ubah(p);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: aktif }}
            style={[g.segmenItem, ringkas ? g.segmenItemRingkas : g.segmenItemPenuh, aktif && g.segmenAktif]}
          >
            <Text style={[g.segmenTeks, aktif && g.segmenTeksAktif]} numberOfLines={ringkas ? 1 : 2}>
              {label ? label(p) : tr(p)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  teks,
  aktif,
  onPress,
  penuh,
  redup,
}: {
  teks: string;
  aktif?: boolean;
  onPress: () => void;
  penuh?: boolean;
  /** Pilihan yang tidak cocok dengan pilihan lain: tetap bisa diketuk, tapi samar. */
  redup?: boolean;
}) {
  const g = useGaya(gayaUi);
  const getar = useGetar();
  return (
    <Pressable
      onPress={() => {
        getar('tik');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: !!aktif }}
      style={({ pressed }) => [
        g.chip,
        penuh && g.chipPenuh,
        aktif && g.chipAktif,
        redup && !aktif && { opacity: 0.3 },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={[g.chipTeks, aktif && g.chipTeksAktif]} numberOfLines={1} adjustsFontSizeToFit={penuh}>
        {tr(teks)}
      </Text>
    </Pressable>
  );
}

export function BarisChip({ children, gulir }: { children: ReactNode; gulir?: boolean }) {
  if (gulir)
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
        {children}
      </ScrollView>
    );
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

/** Kenop sakelar memantul saat diketuk (sama dengan simbol ↩): mengecil lalu kembali dengan pegas. */
export function usePantulKenop() {
  const t = useTema();
  const getar = useGetar();
  const pantul = useRef(new Animated.Value(1)).current;
  const picu = () => {
    getar('ketuk');
    if (!t.gerak) return;
    pantul.setValue(0.8);
    Animated.spring(pantul, { toValue: 1, friction: 4, tension: 180, useNativeDriver: false }).start();
  };
  return { pantul, picu };
}

export function Saklar({ nyala, ubah, label }: { nyala: boolean; ubah: (b: boolean) => void; label: string }) {
  const t = useTema();
  const x = useRef(new Animated.Value(nyala ? 1 : 0)).current;
  const { pantul, picu } = usePantulKenop();
  useEffect(() => {
    Animated.timing(x, {
      toValue: nyala ? 1 : 0,
      duration: t.gerak ? 160 : 0,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [nyala, t.gerak, x]);
  return (
    <Pressable
      onPress={() => {
        picu();
        ubah(!nyala);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: nyala }}
      accessibilityLabel={tr(label)}
      hitSlop={8}
    >
      <Animated.View
        style={{
          width: 51,
          height: 31,
          borderRadius: 16,
          padding: 2,
          backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [t.w.garis3, t.w.amber] }),
        }}
      >
        <Animated.View
          style={{
            width: 27,
            height: 27,
            borderRadius: 14,
            backgroundColor: '#F5F1E8',
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }, { scale: pantul }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

/**
 * Penggeser 0..1 (volume, posisi pemutar). `ubah` dipanggil selama digeser, `selesai` saat dilepas.
 */
export function Penggeser({
  nilai,
  ubah,
  selesai,
  label,
  langkah = 0.1,
}: {
  nilai: number;
  ubah: (v: number) => void;
  selesai?: (v: number) => void;
  label: string;
  langkah?: number;
}) {
  const t = useTema();
  const lebar = useRef(1);
  const akhir = useRef(nilai);
  const v = Math.max(0, Math.min(1, nilai));
  // Posisi dihitung dari pageX relatif ke titik sentuh awal: locationX di Android bisa melompat
  // (relatif ke anak yang tersentuh), yang membuat penggeser tersendat.
  const awal = useRef({ x: 0, page: 0 });
  const terakhir = useRef(-1);
  const hitung = (x: number) => {
    const n = Math.max(0, Math.min(1, x / lebar.current));
    akhir.current = n;
    // Lewati perubahan yang terlalu kecil supaya layar tidak digambar ulang tiap piksel.
    if (Math.abs(n - terakhir.current) < 0.004 && n !== 0 && n !== 1) return;
    terakhir.current = n;
    ubah(n);
  };
  const atur = (n: number) => {
    const b = Math.max(0, Math.min(1, n));
    ubah(b);
    selesai?.(b);
  };
  return (
    <View
      onLayout={(e) => (lebar.current = Math.max(1, e.nativeEvent.layout.width))}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        awal.current = { x: e.nativeEvent.locationX, page: e.nativeEvent.pageX };
        terakhir.current = -1;
        hitung(awal.current.x);
        // true = cegah ScrollView bawaan Android merebut sentuhan saat jari agak miring.
        return true;
      }}
      onResponderMove={(e) => hitung(awal.current.x + e.nativeEvent.pageX - awal.current.page)}
      onResponderRelease={() => {
        ubah(akhir.current);
        selesai?.(akhir.current);
      }}
      onResponderTerminate={() => selesai?.(akhir.current)}
      accessibilityRole="adjustable"
      accessibilityLabel={tr(label)}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => atur(v + (e.nativeEvent.actionName === 'increment' ? langkah : -langkah))}
      style={[{ height: 32, justifyContent: 'center', flex: 1 }, gayaTarik]}
    >
      <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: t.w.garis3 }}>
        <View style={{ width: `${v * 100}%`, height: 4, borderRadius: 2, backgroundColor: t.w.amber }} />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: `${v * 100}%`,
          marginLeft: -10,
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: '#F5F1E8',
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: t.w.garis3,
        }}
      />
    </View>
  );
}
const gayaTarik = { userSelect: 'none', touchAction: 'none', cursor: 'pointer' } as object;

export function Tombol({
  teks,
  onPress,
  utama,
  nonaktif,
}: {
  teks: string;
  onPress: () => void;
  utama?: boolean;
  nonaktif?: boolean;
}) {
  const g = useGaya(gayaUi);
  const t = useTema();
  // Ditekan: mengecil 4% dalam 0,1 dtk (ease-out), dilepas kembali dengan kurva yang sama.
  const tekan = useRef(new Animated.Value(0)).current;
  const ke = (v: number) =>
    t.gerak && Animated.timing(tekan, { toValue: v, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  return (
    <Animated.View style={{ transform: [{ scale: tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] }) }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => ke(1)}
        onPressOut={() => ke(0)}
        disabled={nonaktif}
        accessibilityRole="button"
        style={({ pressed }) => [utama ? g.tombolUtama : g.tombolGaris, nonaktif ? { opacity: 0.5 } : pressed && { opacity: 0.85 }]}
      >
        <Text style={utama ? g.tombolUtamaTeks : g.tombolGarisTeks}>{tr(teks)}</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Papan ketik angka. iPhone: number-pad tidak punya tombol Selesai, dan bilah InputAccessoryView yang dulu
 * ditempel membuat papan ketik isian Tahun lahir tidak mau muncul. Jadi di iPhone dipakai papan angka+tanda baca
 * yang punya tombol Selesai sendiri; huruf/tanda selain angka dibuang oleh isian.
 */
const PAPAN_ANGKA = Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'number-pad';

/**
 * Menutup papan ketik setelah isian lengkap. Jangan panggil Keyboard.dismiss() langsung di onChangeText:
 * di iPhone isian kehilangan fokus sebelum nilai baru terpasang, sehingga angka terakhir (tahun) hilang.
 * Di sini papan ketik baru ditutup setelah nilai yang sudah lengkap tampil di layar.
 */
function useTutupPapanKetik(teks: string, lengkap: (s: string) => boolean) {
  const diketik = useRef(false);
  useEffect(() => {
    if (!diketik.current || !lengkap(teks)) return;
    diketik.current = false;
    const w = setTimeout(() => Keyboard.dismiss(), 150);
    return () => clearTimeout(w);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teks]);
  return () => {
    diketik.current = true;
  };
}

/** Kolom isian bergaya baris (label kiri, isi kanan). */
export function IsianTeks({
  label,
  nilai,
  ubah,
  contoh,
  akhir,
  angka,
}: {
  label: string;
  nilai: string;
  ubah: (s: string) => void;
  contoh?: string;
  akhir?: boolean;
  /** Papan ketik angka, maks. 4 digit (mis. tahun). */
  angka?: boolean;
}) {
  const g = useGaya(gayaUi);
  const t = useTema();
  // Tahun lengkap 4 digit: papan ketik tertutup sendiri, SETELAH angka terakhir tampil.
  const tutupNanti = useTutupPapanKetik(angka ? nilai : '', (s) => s.replace(/\D/g, '').length === 4);
  return (
    <View style={[g.baris, !akhir && g.barisGaris]}>
      <Text style={[g.barisJudul, { flexShrink: 0 }]}>{tr(label)}</Text>
      <TextInput
        value={nilai}
        onChangeText={(s) => {
          tutupNanti();
          ubah(s);
        }}
        placeholder={contoh ? tr(contoh) : undefined}
        placeholderTextColor={t.w.abuGelap}
        accessibilityLabel={tr(label)}
        style={g.isian}
        keyboardType={angka ? PAPAN_ANGKA : undefined}
        maxLength={angka ? 4 : undefined}
        // Tombol Selesai di papan ketik menutup papan ketik.
        returnKeyType="done"
        submitBehavior="blurAndSubmit"
      />
    </View>
  );
}

/** Isian tanggal HH/BB/TTTT tanpa pustaka tambahan (sama di iOS, Android, web). */
export function IsianTanggal({
  label,
  nilai,
  ubah,
  akhir,
}: {
  label: string;
  nilai: Tanggal | null;
  ubah: (t: Tanggal | null) => void;
  akhir?: boolean;
}) {
  const g = useGaya(gayaUi);
  const t = useTema();
  const keTeks = (x: Tanggal | null) =>
    x ? `${String(x.hari).padStart(2, '0')}/${String(x.bulan).padStart(2, '0')}/${x.tahun}` : '';
  const [teks, setTeks] = useState(keTeks(nilai));
  useEffect(() => {
    // Sinkron bila nilai diubah dari luar.
    const d = teks.replace(/\D/g, '');
    const kini = d.length === 8 ? dariKunci(`${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`) : null;
    if (nilai && (!kini || keKunci(kini) !== keKunci(nilai))) setTeks(keTeks(nilai));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nilai]);
  const digit = teks.replace(/\D/g, '');
  const salah = digit.length === 8 && !nilai;
  // Tanggalnya ada tapi di luar rentang mesin, atau memang tidak ada (mis. 31/02).
  const pesanSalah =
    salah && dariKunci(`${digit.slice(4)}-${digit.slice(2, 4)}-${digit.slice(0, 2)}`)
      ? 'Tahun harus antara 1900 dan 2100.'
      : 'Tanggal ini tidak ada. Periksa hari dan bulannya.';
  // Tanggal lengkap & sah: papan ketik tertutup sendiri (hasil dan tombol Simpan langsung terlihat).
  const tutupNanti = useTutupPapanKetik(teks, () => !!nilai);
  return (
    <View style={!akhir && g.barisGaris}>
    <View style={g.baris}>
      <Text style={[g.barisJudul, { flexShrink: 0 }]}>{tr(label)}</Text>
      <TextInput
        value={teks}
        onChangeText={(s) => {
          const d = s.replace(/\D/g, '').slice(0, 8);
          const f =
            d.length > 4
              ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
              : d.length > 2
                ? `${d.slice(0, 2)}/${d.slice(2)}`
                : d;
          setTeks(f);
          const tgl = d.length === 8 ? dariKunci(`${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`) : null;
          const sah = tgl && tgl.tahun >= 1900 && tgl.tahun <= 2100 ? tgl : null;
          tutupNanti();
          ubah(sah);
        }}
        placeholder={tr('hh/bb/tttt')}
        placeholderTextColor={t.w.abuGelap}
        keyboardType={PAPAN_ANGKA}
        maxLength={10}
        accessibilityLabel={tr('{label}, format hari bulan tahun', { label: tr(label) })}
        style={[g.isian, salah && { color: t.w.minggu }]}
        returnKeyType="done"
        submitBehavior="blurAndSubmit"
      />
    </View>
    {salah && (
      <Text style={g.pesanSalah} accessibilityRole="alert" accessibilityLiveRegion="polite">
        {tr(pesanSalah)}
      </Text>
    )}
    </View>
  );
}

/* ---------- Lembar bawah / panel ---------- */

/**
 * Panel mengambang di atas dock (Cari, Pengaturan) atau lembar dari bawah (Tambah).
 * Muncul dengan geser naik singkat; tidak menggeser tata letak di belakangnya.
 */
/**
 * Sistem panel mengambang (redesain 18 Des): Tambah, Cari, Pengaturan memakai segitiga penghubung yang ujungnya
 * tepat di tombol asalnya. `x` = posisi ujung (px, dihitung dari tepi kiri wadah panel). `dariAtas` = panel turun dari
 * tombol + di bilah atas: segitiga di atas, pegangan & ✕ di bawah, geser ke atas untuk menutup.
 */
export const KonteksPanel = createContext<{ x?: number; dariAtas?: boolean }>({});

const SEGITIGA = 22;
const TINGGI_SEGITIGA = 10;

export function Lembar({
  judul,
  tutup,
  children,
  mengambang,
  ringkas,
  tinggi,
}: {
  judul: string;
  tutup: () => void;
  children: ReactNode;
  /** true = panel berbingkai di atas dock; false = lembar menempel di bawah layar. */
  mengambang?: boolean;
  /** Panel mengambang setinggi isinya saja (menempel di atas dock), mis. panel +. */
  ringkas?: boolean;
  tinggi?: number | `${number}%`;
}) {
  const g = useGaya(gayaUi);
  const t = useTema();
  const mendatar = useMendatar();
  const { x: penunjukX, dariAtas: dariAtasKonteks } = useContext(KonteksPanel);
  const dariAtas = !!mengambang && !!dariAtasKonteks;
  const adaPenunjuk = !!mengambang && penunjukX !== undefined;
  // Panel dari bawah dengan segitiga: beri ruang di bawah untuk segitiga yang menunjuk tab dock.
  const jarakBawah = adaPenunjuk && !dariAtas ? 16 : 6;
  // Papan ketik (web): naikkan tepi bawah panel di atas papan ketik, tata letak lain tetap diam.
  const papan = usePapanKetikWeb();
  const kotak = useRef<unknown>(null);
  const [angkat, setAngkat] = useState(0);
  useEffect(() => {
    if (!mengambang) return;
    const el = kotak.current as unknown as HTMLElement | null;
    const induk = el?.parentElement;
    if (!papan || !induk) return setAngkat(0);
    // Jarak tepi bawah wadah panel ke bawah layar (tanpa imbangan geser di #root).
    const vv = window.visualViewport;
    const geser = vv && Math.abs(vv.scale - 1) < 0.01 ? Math.max(0, Math.round(vv.offsetTop)) : 0;
    const sisaBawah = window.innerHeight - (induk.getBoundingClientRect().bottom - geser);
    setAngkat(Math.max(0, papan - sisaBawah));
    // Setelah panel memendek, pastikan isian yang aktif tetap terlihat.
    setTimeout(() => (document.activeElement as HTMLElement | null)?.scrollIntoView?.({ block: 'nearest' }), 60);
  }, [papan, mengambang]);
  const naik = useRef(new Animated.Value(t.gerak ? 0 : 1)).current;
  useEffect(() => {
    if (!t.gerak) return;
    Animated.timing(naik, { toValue: 1, duration: 260, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [naik, t.gerak]);
  // Tutup lewat tombol: kembali ke arah asal & pudar 0,18 dtk ease-in (keluar lebih cepat dari masuk), lalu dilepas.
  const tutupHalus = () =>
    t.gerak
      ? Animated.timing(naik, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => tutup())
      : tutup();
  // Geser ke arah asal panel (bawah; ke atas untuk panel +) dari pegangan / judul untuk menutup; panel mengikuti jari.
  const tarik = useRef(new Animated.Value(0)).current;
  const arah = dariAtas ? -1 : 1;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) => g.dy * arah > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
        onPanResponderMove: (_, g) => tarik.setValue(arah * Math.max(0, g.dy * arah)),
        onPanResponderRelease: (_, g) => {
          if (g.dy * arah > 70 || g.vy * arah > 0.5)
            Animated.timing(tarik, { toValue: 600 * arah, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(
              tutup,
            );
          else Animated.spring(tarik, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
        },
        onPanResponderTerminate: () => Animated.spring(tarik, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start(),
      }),
    [tarik, tutup, arah],
  );
  // Layar redup memudar mengikuti jari saat panel ditarik menutup; panel sendiri tetap pekat & lewat di belakang dock.
  const tampak = Animated.multiply(naik, tarik.interpolate({ inputRange: [-420, 0, 420], outputRange: [0, 1, 0], extrapolate: 'clamp' }));
  const gerak = {
    opacity: naik,
    transform: [{ translateY: Animated.add(naik.interpolate({ inputRange: [0, 1], outputRange: [40 * arah, 0] }), tarik) }],
  };
  const besar = mengambang && !mendatar && !ringkas;
  // Cari/Pengaturan: ✕ sejajar dengan garis pegangan di atas (pemilik 18 Des), bukan dengan judul.
  const tombolX = <TombolX onPress={tutupHalus} />;
  return (
    <>
      {mengambang && !mendatar && (
        // Layar redup ikut memudar bersama panel (dulu hilang mendadak). Menutup seluruh layar sampai bawah;
        // dock digambar di atasnya sehingga tetap terang & tidak ada garis potong lurus di area dock.
        <Animated.View pointerEvents="none" style={[g.redupPanel, { opacity: tampak }]} />
      )}
      <Animated.View
        ref={kotak as never}
        accessibilityViewIsModal
        style={[
          mengambang ? [g.panel, ringkas && g.panelRingkas] : [g.lembar, { alignSelf: 'center', width: '100%', maxWidth: 640 }],
          mengambang && { bottom: jarakBawah },
          // Tombol + dekat sudut kanan atas: sudut itu dibuat kecil agar garis segitiga tidak jatuh di lengkungan.
          dariAtas && { top: SEGITIGA / 2 + 2, bottom: 'auto', paddingTop: 14, paddingBottom: 6, borderTopRightRadius: 12 },
          tinggi !== undefined && { height: tinggi },
          angkat > 0 && { bottom: jarakBawah + angkat },
          gerak,
        ]}
      >
        {dariAtas ? (
          <>
            <Text style={[g.lembarJudul, { marginBottom: 6 }]} accessibilityRole="header">
              {tr(judul)}
            </Text>
            {children}
            {/* Panel turun dari atas: pegangan & ✕ di bawah; garis sejajar sisi bawah ✕ (pemilik 18 Des). */}
            <View {...pan.panHandlers} style={[g.areaTarik, g.kakiAtas]}>
              <View style={[g.pegangan, { marginBottom: 0, position: 'absolute', top: 32, left: '50%', marginLeft: -18 }]} />
              <View style={g.xBawah}>{tombolX}</View>
            </View>
          </>
        ) : (
          <>
            <View {...pan.panHandlers} style={g.areaTarik}>
              <View style={[g.pegangan, besar && { marginTop: 9, marginBottom: 14 }]} />
              {besar && <View style={g.xAtas}>{tombolX}</View>}
              <View style={g.lembarKepala}>
                <Text style={besar ? g.lembarJudulBesar : g.lembarJudul} accessibilityRole="header">
                  {tr(judul)}
                </Text>
                {!besar && tombolX}
              </View>
            </View>
            {children}
          </>
        )}
      </Animated.View>
      {adaPenunjuk && (
        // Segitiga penghubung: hanya bagian yang menonjol keluar panel (bukan persegi diputar, yang dulu tampak
        // seperti belah ketupat di atas isi saat digulir).
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              width: SEGITIGA,
              height: TINGGI_SEGITIGA + 2,
              left: (penunjukX as number) - SEGITIGA / 2,
            },
            dariAtas ? { top: SEGITIGA / 2 + 2 - TINGGI_SEGITIGA } : { bottom: jarakBawah - TINGGI_SEGITIGA },
            { opacity: naik, transform: gerak.transform },
          ]}
        >
          <Svg width={SEGITIGA} height={TINGGI_SEGITIGA + 2} viewBox={`0 0 ${SEGITIGA} ${TINGGI_SEGITIGA + 2}`}>
            {/* Pemilik 18 Des: ekor balon percakapan. Isi = warna panel, garis tepi menyambung tanpa garis di pangkal,
                sehingga panel + ekor tampak satu bentuk (seperti balon chat). */}
            {dariAtas ? (
              <>
                <Path d={`M0 ${TINGGI_SEGITIGA + 2}L0 ${TINGGI_SEGITIGA + 0.5}Q${SEGITIGA * 0.35} ${TINGGI_SEGITIGA * 0.7} ${SEGITIGA / 2} 0.5Q${SEGITIGA * 0.65} ${TINGGI_SEGITIGA * 0.7} ${SEGITIGA} ${TINGGI_SEGITIGA + 0.5}L${SEGITIGA} ${TINGGI_SEGITIGA + 2}Z`} fill={t.w.bg} />
                <Path d={`M0 ${TINGGI_SEGITIGA + 0.5}Q${SEGITIGA * 0.35} ${TINGGI_SEGITIGA * 0.7} ${SEGITIGA / 2} 0.5Q${SEGITIGA * 0.65} ${TINGGI_SEGITIGA * 0.7} ${SEGITIGA} ${TINGGI_SEGITIGA + 0.5}`} stroke={t.w.garis3} strokeWidth={1} strokeLinejoin="round" fill="none" />
              </>
            ) : (
              <>
                <Path d={`M0 0L0 1.5Q${SEGITIGA * 0.35} ${TINGGI_SEGITIGA * 0.3 + 1} ${SEGITIGA / 2} ${TINGGI_SEGITIGA + 1.5}Q${SEGITIGA * 0.65} ${TINGGI_SEGITIGA * 0.3 + 1} ${SEGITIGA} 1.5L${SEGITIGA} 0Z`} fill={t.w.bg} />
                <Path d={`M0 1.5Q${SEGITIGA * 0.35} ${TINGGI_SEGITIGA * 0.3 + 1} ${SEGITIGA / 2} ${TINGGI_SEGITIGA + 1.5}Q${SEGITIGA * 0.65} ${TINGGI_SEGITIGA * 0.3 + 1} ${SEGITIGA} 1.5`} stroke={t.w.garis3} strokeWidth={1} strokeLinejoin="round" fill="none" />
              </>
            )}
          </Svg>
        </Animated.View>
      )}
    </>
  );
}

export function gayaUi(t: Tema) {
  const w = t.w;
  return StyleSheet.create({
    judulBagian: { color: w.abu, fontSize: t.fs(12), letterSpacing: 0.6, marginTop: 18, marginBottom: 6, marginLeft: 4 },
    catatan: {
      backgroundColor: w.kartu,
      borderRadius: 10,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: w.garis3,
      padding: 10,
      marginTop: 10,
    },
    catatanTeks: { color: w.fg2, fontSize: t.fs(12.5), lineHeight: t.fs(18) },
    kelompok: { backgroundColor: w.kartu, borderRadius: 12, overflow: 'hidden' },
    baris: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11, minHeight: 48 },
    barisGaris: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis3 },
    barisJudul: { color: w.fg, fontSize: t.fs(15.5), fontWeight: '400', flexShrink: 1 },
    barisJudulTebal: { fontWeight: '600' },
    areaTarik: { userSelect: 'none' } as object,
    barisSub: { color: w.abu, fontSize: t.fs(12.5) },
    segmen: { flexDirection: 'row', backgroundColor: w.garis2, borderRadius: 9, padding: 2 },
    segmenItem: { paddingVertical: 7, paddingHorizontal: 8, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
    // Jangan pakai `flex: 1` di sini: di Android (Yoga) flex > 0 membuat flexBasis 0 walau flexBasis 'auto',
    // sehingga pilihan ringkas menyusut jadi kotak kosong tanpa teks.
    segmenItemPenuh: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    segmenItemRingkas: { paddingHorizontal: 12 },
    segmenAktif: { backgroundColor: t.terang ? '#F5F1E8' : '#3A3A3A' },
    // Lebar tiap pilihan tetap: huruf A++ dibatasi dan boleh dua baris, supaya tidak terpotong "Mendata…".
    segmenTeks: { color: w.fg, fontSize: Math.min(t.fs(13), 15), textAlign: 'center' },
    segmenTeksAktif: { fontWeight: '700' },
    chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: w.garis3 },
    chipPenuh: { paddingHorizontal: 4, alignItems: 'center' },
    pesanSalah: { color: w.fg, fontSize: t.fs(13), paddingHorizontal: 14, paddingBottom: 12 },
    chipAktif: { backgroundColor: w.amber, borderColor: w.amber },
    chipTeks: { color: w.fg, fontSize: t.fs(13.5) },
    chipTeksAktif: { color: w.gelapTeks, fontWeight: '600' },
    tombolUtama: { backgroundColor: w.amber, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
    tombolUtamaTeks: { color: w.gelapTeks, fontSize: t.fs(15), fontWeight: '700' },
    tombolGaris: { borderRadius: 12, borderWidth: 1, borderColor: w.garis3, paddingVertical: 12, alignItems: 'center' },
    tombolGarisTeks: { color: w.fg, fontSize: t.fs(15), fontWeight: '600' },
    isian: {
      flex: 1,
      color: w.fg,
      // Min 16px: di bawah itu Safari iOS memperbesar layar saat isian disentuh.
      fontSize: Math.max(16, t.fs(15)),
      textAlign: 'right',
      paddingVertical: 4,
      minWidth: 80,
      outlineStyle: 'none',
    } as object,
    panel: {
      position: 'absolute',
      left: 8,
      right: 8,
      bottom: 6,
      top: 0,
      backgroundColor: w.bg,
      borderRadius: 28,
      borderWidth: 1,
      borderColor: w.garis3,
      paddingHorizontal: 16,
      paddingTop: 8,
      overflow: 'hidden',
    },
    redupPanel: { position: 'absolute', top: -2000, bottom: -2000, left: -2000, right: -2000, backgroundColor: 'rgba(0,0,0,0.6)' },
    // Panel setinggi isi, menempel di atas dock (panel +).
    panelRingkas: { top: 'auto', maxHeight: '100%' },
    lembar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: w.kartu,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 24,
    },
    // Panel + (turun dari atas): garis pegangan & ✕ di satu baris, pusatnya tepat sama (22 dari atas baris).
    kakiAtas: { height: 44, marginTop: 4 },
    xBawah: { position: 'absolute', right: -4, top: 7 },
    // Cari/Pengaturan: pusat ✕ = pusat garis pegangan (garis: atas 9, tinggi 5 -> pusat 11,5; ✕ 30 -> atas -3,5).
    xAtas: { position: 'absolute', right: 0, top: -3.5 },
    segitiga: {
      position: 'absolute',
      width: SEGITIGA,
      height: SEGITIGA,
      backgroundColor: w.bg,
      borderColor: w.garis3,
    },
    segitigaBawah: { borderRightWidth: 1, borderBottomWidth: 1 },
    segitigaAtas: { borderLeftWidth: 1, borderTopWidth: 1 },
    pegangan: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: w.garis3, marginBottom: 10 },
    lembarKepala: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, marginTop: 4 },
    lembarJudul: { color: w.fg, fontSize: t.fs(19), fontWeight: '700' },
    lembarJudulBesar: { color: w.fg, fontSize: t.fs(30), fontWeight: '700', marginTop: 18 },
  });
}
