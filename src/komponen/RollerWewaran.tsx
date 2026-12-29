import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useGaya, useTema, type Tema } from '@/tema';
import { tr } from '@/bahasa';
import { useBunyi } from '@/suara';
import { useGetar } from '@/getar';
import { JEDA_KOLOM } from '@/gerak';

export const TINGGI_BARIS = 36;
const TERLIHAT = 4; // 1 baris tengah + 1,5 di atas + 1,5 di bawah (ujung terpotong setengah)
/** Saat layar dibuka, tiap kolom berputar masuk sejauh ini (baris) lalu berhenti di nilainya. */
const BARIS_MASUK = 3;
const JEDA_DIAM = 140; // ms tanpa gulir = roller berhenti

/**
 * Satu kolom roller. Baris 0 = "—" (tidak tahu), baris i+1 = pilihan i.
 * `nilai` null = "—". Pilihan yang tidak mungkin (redup) tetap bisa dipilih.
 */
export function KolomRoller({
  judul,
  lebar = 1,
  pilihan,
  nilai,
  ubah,
  redup,
  pamer = 0,
  pamerKe,
  urutan = 0,
}: {
  judul: string;
  /** Urutan kolom (0 = paling kiri): roller yang berputar sendiri mulai 100 ms sesudah kolom di kirinya (pemilik 29 Des). */
  urutan?: number;
  /** Naik nilainya = roller berputar sendiri sebentar lalu berhenti di `pamerKe`. */
  pamer?: number;
  /** Indeks pilihan tempat roller berhenti saat pamer. */
  pamerKe?: number;
  lebar?: number;
  pilihan: string[];
  nilai: number | null;
  ubah: (v: number | null) => void;
  redup: (i: number) => boolean;
}) {
  const t = useTema();
  const g = useGaya(buatGaya);
  const bunyi = useBunyi();
  const getar = useGetar();
  // Tiap baris roller berganti: klik pelan + getar "tik" halus (masing-masing ikut sakelarnya).
  const klik = () => {
    bunyi('klik');
    getar('tik');
  };
  const baris = ['—', ...pilihan];
  const saring = pilihan.some((_, i) => redup(i));
  const target = nilai === null ? 0 : nilai + 1;
  const [tengah, setTengah] = useState(target);
  const gulir = useRef<ScrollViewInstance>(null);
  const tujuan = useRef<number | null>(null); // baris yang sedang dituju oleh gulir dari kode
  const diam = useRef<ReturnType<typeof setTimeout> | null>(null);
  const siap = useRef(false);
  const [lebarKolom, setLebarKolom] = useState(0);
  // Nama panjang (Saniscara, 20. Medangkungan) mengecil seperlunya supaya tetap terbaca utuh di kolomnya.
  const muat = (teks: string, ukuran: number, titik: boolean) =>
    lebarKolom ? Math.max(9, Math.min(ukuran, (lebarKolom - 6 - (titik ? 10 : 0)) / (teks.length * 0.61))) : ukuran;
  // Baris terakhir yang sudah berbunyi klik. Klik berbunyi tiap kali baris tengah berganti,
  // baik digulir jari maupun diputar sendiri oleh app (mis. pancawara menyesuaikan wuku).
  const barisBunyi = useRef(target);

  // Nilai berubah dari luar (mis. ketuk kemungkinan, atau pilihan lain dikosongkan): putar ke sana.
  useEffect(() => {
    const jeda = t.gerak ? urutan * JEDA_KOLOM : 0;
    if (!siap.current) {
      // Masuk: mulai beberapa baris dari nilainya, lalu berputar ke sana, kolom demi kolom. Tanpa bunyi/getar.
      const dari = target >= BARIS_MASUK ? target - BARIS_MASUK : Math.min(baris.length - 1, target + BARIS_MASUK);
      const id = [
        setTimeout(() => {
          gulir.current?.scrollTo({ y: (t.gerak ? dari : target) * TINGGI_BARIS, animated: false });
          if (!t.gerak) siap.current = true;
        }, 30),
      ];
      if (t.gerak) {
        id.push(
          setTimeout(() => !siap.current && gulir.current?.scrollTo({ y: target * TINGGI_BARIS, animated: true }), 120 + jeda),
          setTimeout(() => (siap.current = true), 620 + jeda),
        );
      }
      setTengah(target);
      return () => id.forEach(clearTimeout);
    }
    if (tengah === target && tujuan.current === null) return;
    tuju(target, jeda);
    // Roller ikut berputar sendiri (mis. pancawara menyesuaikan wuku): klik tiap baris yang dilewati (onScroll),
    // seperti roller yang diputar jari. Cadangan: bila tak ada kejadian gulir, klik sekali.
    const cadangan = setTimeout(() => {
      if (barisBunyi.current !== target) {
        barisBunyi.current = target;
        klik();
      }
    }, 260 + jeda);
    const mulai = setTimeout(() => {
      setTengah(target);
      gulir.current?.scrollTo({ y: target * TINGGI_BARIS, animated: true });
    }, jeda);
    return () => {
      clearTimeout(mulai);
      clearTimeout(cadangan);
    };
  }, [target]);

  useEffect(() => {
    // Web: gulir roller jangan ikut menggulir panel saat sampai ujung.
    if (Platform.OS === 'web') {
      const el = (gulir.current as unknown as { getScrollableNode?: () => HTMLElement })?.getScrollableNode?.();
      if (el) el.style.overscrollBehavior = 'contain';
    }
    return () => {
      if (diam.current) clearTimeout(diam.current);
      if (lepas.current) clearTimeout(lepas.current);
    };
  }, []);

  // Pamer (pemilik 18 Des): saat wewaran lengkap, roller tahun berputar sendiri ~1,2 dtk lalu BERHENTI di satu
  // tahun acak (dipilih); pengguna lalu mencari sendiri tahun yang tepat.
  useEffect(() => {
    if (!pamer || pamerKe === undefined || !siap.current) return;
    const tujuanBaris = Math.min(baris.length - 1, pamerKe + 1);
    const awal = tengah;
    const selesaiPamer = () => {
      tuju(tujuanBaris);
      setTengah(tujuanBaris);
      ubah(tujuanBaris - 1);
    };
    if (!t.gerak) {
      gulir.current?.scrollTo({ y: tujuanBaris * TINGGI_BARIS, animated: false });
      selesaiPamer();
      return;
    }
    const LAMA = 1200;
    const mulai = Date.now();
    let id = 0;
    tujuan.current = tujuanBaris;
    if (lepas.current) clearTimeout(lepas.current);
    const langkah = () => {
      const p = Math.min(1, (Date.now() - mulai) / LAMA);
      const e = 1 - Math.pow(1 - p, 3); // cepat di awal, melambat sampai berhenti
      gulir.current?.scrollTo({ y: (awal + (tujuanBaris - awal) * e) * TINGGI_BARIS, animated: false });
      if (p < 1) id = requestAnimationFrame(langkah);
      else selesaiPamer();
    };
    id = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(id);
  }, [pamer]);

  // Tandai gulir dari app; dilepas sendiri bila tidak ada kejadian gulir (posisi sudah sama).
  const lepas = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tuju = (i: number, jeda = 0) => {
    tujuan.current = i;
    if (lepas.current) clearTimeout(lepas.current);
    lepas.current = setTimeout(() => (tujuan.current = null), 700 + jeda);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.min(baris.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / TINGGI_BARIS)));
    if (i !== tengah) setTengah(i);
    if (!siap.current) return; // gerak masuk, bukan pilihan pengguna
    if (i !== barisBunyi.current) {
      barisBunyi.current = i;
      klik();
    }
    if (diam.current) clearTimeout(diam.current);
    diam.current = setTimeout(() => {
      if (tujuan.current !== null) {
        // Gulir dari kode sudah sampai: jangan dianggap pilihan pengguna.
        if (i === tujuan.current) tujuan.current = null;
        return;
      }
      if (i !== target) ubah(i === 0 ? null : i - 1);
    }, JEDA_DIAM);
  };

  const pilihBaris = (i: number) => {
    siap.current = true;
    if (i === tengah) return;
    tuju(i);
    // Klik langsung saat diketuk; baris yang dilewati menuju ke sana ikut berbunyi lewat onScroll.
    barisBunyi.current = i;
    klik();
    setTengah(i);
    gulir.current?.scrollTo({ y: i * TINGGI_BARIS, animated: true });
    if (i !== target) ubah(i === 0 ? null : i - 1);
  };

  return (
    <View style={[g.kolom, { flex: lebar }]} onLayout={(e) => setLebarKolom(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={gulir}
        style={{ height: TINGGI_BARIS * TERLIHAT }}
        showsVerticalScrollIndicator={false}
        snapToInterval={TINGGI_BARIS}
        decelerationRate="fast"
        nestedScrollEnabled
        onScroll={onScroll}
        // Jari menyentuh roller: gerak masuk berhenti, gulir berikutnya adalah pilihan pengguna.
        onScrollBeginDrag={() => (siap.current = true)}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingVertical: TINGGI_BARIS * 1.5 }}
        accessibilityLabel={tr(judul)}
      >
        {baris.map((teks, i) => {
          const jarak = Math.abs(i - tengah);
          const aktif = i === tengah;
          const mati = i > 0 && redup(i - 1);
          // Redesain 18 Des: yang tidak cocok cukup diredupkan kuat (tanpa coret); yang cocok tebal + titik kuning,
          // hanya bila kolom ini memang tersaring (ada baris yang tidak cocok).
          const cocok = i > 0 && !mati && saring;
          return (
            <Pressable
              key={i}
              style={g.baris}
              onPress={() => pilihBaris(i)}
              accessibilityRole="button"
              accessibilityLabel={i === 0 ? tr('Tidak tahu') : teks}
              accessibilityState={{ selected: aktif }}
            >
              <View style={g.isiBaris}>
                {cocok && !aktif && <View style={g.titik} />}
                <Text
                  numberOfLines={1}
                  style={[
                    aktif ? g.aktif : g.teks,
                    cocok && !aktif && g.cocok,
                    { fontSize: muat(teks, t.fs(aktif ? 16.5 : 15), cocok && !aktif) },
                    !aktif && { opacity: mati ? 0.2 : cocok ? 1 : jarak === 1 ? 0.85 : 0.45 },
                  ]}
                >
                  {teks}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    kolom: { flex: 1, minWidth: 0 },
    baris: { height: TINGGI_BARIS, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
    teks: { color: w.fg, fontSize: t.fs(15) },
    isiBaris: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%' },
    titik: { width: 5, height: 5, borderRadius: 3, backgroundColor: w.kuning },
    cocok: { fontWeight: '700' },
    aktif: { color: w.aksenTeks, fontSize: t.fs(16.5), fontWeight: '700' },
  });
};

/** Wadah kolom roller: judul kolom di atas, pita sorot di baris tengah. */
export function WadahRoller({ judul, children }: { judul: [string, number][]; children: ReactNode }) {
  const t = useTema();
  const w = t.w;
  return (
    <View style={{ backgroundColor: w.kartu, borderRadius: 14, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 6, marginTop: 6 }}>
      <View style={{ flexDirection: 'row', gap: 4, marginBottom: 2 }}>
        {judul.map(([j, f]) => (
          <Text key={j} numberOfLines={1} style={{ flex: f, color: w.abu, fontSize: t.fs(11), textAlign: 'center' }}>
            {tr(j)}
          </Text>
        ))}
      </View>
      <View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: TINGGI_BARIS * 1.5,
            height: TINGGI_BARIS,
            borderRadius: 9,
            backgroundColor: w.garis2,
            borderWidth: 1,
            borderColor: w.garis3,
          }}
        />
        <View style={{ flexDirection: 'row', gap: 4 }}>{children}</View>
      </View>
    </View>
  );
}
