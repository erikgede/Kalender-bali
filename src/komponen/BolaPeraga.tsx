/**
 * Petunjuk gerakan "bola peraga" (pemilik 19 Des): bola ivory samar memperagakan gerakan TANPA teks, dan app ikut
 * bereaksi pada tiap ketukan/geseran (pop-out terbuka, daftar naik, pindah mode) sehingga pengguna paham sendiri.
 * Alur penuh (±9 dtk): bola muncul di tengah -> ketuk ring (pop-out) -> ketuk ✕ pop-out -> geser naik kartu (daftar
 * terbuka sampai "Ciutkan") -> ketuk Ciutkan -> ketuk Kalender (mode bulan) -> ketuk Kalender (kembali ke 3 ring).
 * Ketuk di mana saja = lewati.
 * Aturan kapan tampil ada di state/petunjuk-bola.ts.
 *
 * Bola digambar di dua lapisan: `akar` (di atas beranda + dock) dan `daftar` (di dalam Modal daftar kartu, karena
 * Modal selalu menutupi lapisan lain). Posisi sasaran diukur dengan measureInWindow lalu dikurangi asal lapisan.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type HostInstance } from 'react-native';
import { tr } from '@/bahasa';
import { useKalender } from '@/state/kalender';
import { usePengaturan } from '@/state/pengaturan';
import {
  KUNCI_BOLA,
  KUNCI_COBA,
  bacaCatatan,
  bacaCoba,
  catatHasil,
  putuskanBola,
  type GerakCoba,
  type LangkahBola,
} from '@/state/petunjuk-bola';
import { BIDANG, useTema } from '@/tema';

// ---------- Penyimpanan bersama (tingkat modul) ----------

type Sasaran = 'ring' | 'kartu' | 'x' | 'xPopout' | 'tabKal';
type Ukur = { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null;
type Kotak = { x: number; y: number; w: number; h: number };

const sasaran: Partial<Record<Sasaran, { current: Ukur }>> = {};
/** Aksi daftar kartu yang dipasang KartuRahinan. */
export const aksiBola: {
  buka?: () => void;
  tutup?: () => void;
  terbuka?: () => boolean;
  bukaPopout?: () => void;
  tutupPopout?: () => void;
  tekanKalender?: () => void;
} = {};

interface Keadaan {
  urutan: LangkahBola[] | null;
  i: number;
  /** Nomor putaran, supaya langkah yang sama dimulai ulang bila alur diputar lagi. */
  n: number;
  /** true sampai keputusan tampil/tidak pada pembukaan ini dibuat (petunjuk lain menunggu). */
  menunggu: boolean;
}
let kd: Keadaan = { urutan: null, i: 0, n: 0, menunggu: true };
const pendengar = new Set<() => void>();
const ubah = (k: Partial<Keadaan>) => {
  kd = { ...kd, ...k };
  pendengar.forEach((f) => f());
};
const langgan = (f: () => void) => {
  pendengar.add(f);
  return () => pendengar.delete(f);
};
const useKeadaan = () => useSyncExternalStore(langgan, () => kd, () => kd);

/** Posisi terakhir bola (koordinat jendela), supaya langkah berikutnya mulai dari situ. */
let posAkhir: { x: number; y: number } | null = null;
let keputusan: { urutan: LangkahBola[]; mini?: GerakCoba } | null = null;
let sudahSesiIni = false;
let ulangTerakhir = -1;

/** Daftarkan view sasaran bola (ring, kartu, pegangan, ✕, tab Kalender). */
export function useSasaranBola(nama: Sasaran, aktif = true) {
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    if (!aktif) return;
    const r = ref as unknown as { current: Ukur };
    sasaran[nama] = r;
    return () => {
      if (sasaran[nama] === r) delete sasaran[nama];
    };
  }, [nama, aktif]);
  return ref;
}

/** Catat gerakan yang sudah dicoba pengguna sendiri (bukan oleh bola). */
export function catatCobaBola(g: GerakCoba) {
  if (kd.urutan) return;
  AsyncStorage.getItem(KUNCI_COBA)
    .then((v) => {
      const c = bacaCoba(v);
      if (c[g]) return;
      return AsyncStorage.setItem(KUNCI_COBA, JSON.stringify({ ...c, [g]: Date.now() }));
    })
    .catch(() => {});
}

function ukur(nama: Sasaran): Promise<Kotak | null> {
  const r = sasaran[nama]?.current;
  if (!r?.measureInWindow) return Promise.resolve(null);
  return new Promise((ok) => {
    let selesai = false;
    const t = setTimeout(() => !selesai && ok(null), 400);
    r.measureInWindow!((x, y, w, h) => {
      selesai = true;
      clearTimeout(t);
      ok(Number.isFinite(x) && Number.isFinite(y) && w > 0 ? { x, y, w, h } : null);
    });
  });
}

const tempatLangkah = (l: LangkahBola): 'akar' | 'daftar' => (l === 'ciutkan' ? 'daftar' : 'akar');

function akhiri(hasil: 'selesai' | 'lewati') {
  const k = keputusan;
  keputusan = null;
  posAkhir = null;
  if (hasil === 'lewati') {
    if (aksiBola.terbuka?.()) aksiBola.tutup?.();
    aksiBola.tutupPopout?.();
  }
  ubah({ urutan: null, i: 0 });
  if (!k) return;
  const ulang = ulangTerakhir;
  AsyncStorage.getItem(KUNCI_BOLA)
    .then((v) => AsyncStorage.setItem(KUNCI_BOLA, JSON.stringify(catatHasil(bacaCatatan(v), k, hasil, ulang, Date.now()))))
    .catch(() => {});
}

function maju() {
  const u = kd.urutan;
  if (!u) return;
  const kini = u[kd.i];
  const lanjut = kd.i + 1;
  if (lanjut >= u.length) return akhiri('selesai');
  // Beri waktu app bereaksi (daftar terbuka & tergulir, daftar menutup) sebelum langkah berikutnya diukur.
  const jeda = kini === 'naik' ? 950 : kini === 'ciutkan' ? 250 : 0;
  if (kini === 'ciutkan') aksiBola.tutup?.();
  if (!jeda) return ubah({ i: lanjut });
  ubah({ i: -1 });
  setTimeout(() => kd.urutan && ubah({ i: lanjut }), jeda);
}

// ---------- Tampilan ----------

const UK = 34; // diameter bola
const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);
const halus = Easing.inOut(Easing.cubic);

/** Lapisan bola. `tempat` = akar (di tata letak tab) atau daftar (di dalam Modal daftar kartu). */
export function LapisBola({ tempat }: { tempat: 'akar' | 'daftar' }) {
  const k = useKeadaan();
  const t = useTema();
  const asal = useRef<HostInstance>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const ukurAsal = () =>
    asal.current?.measureInWindow?.((x, y) => setOrigin({ x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 }));

  const langkah = k.urutan && k.i >= 0 ? k.urutan[k.i] : undefined;
  const aktif = !!langkah && tempatLangkah(langkah) === tempat;
  // Selama alur penuh berjalan, semua ketukan di lapisan ini = lewati (juga di jeda antarlangkah).
  const tangkap = !!k.urutan && (tempat === 'akar' ? !langkah || tempatLangkah(langkah) === 'akar' : aktif || k.i === -1);
  return (
    <>
      {tempat === 'akar' && <PemicuBola />}
      <View
        ref={asal}
        onLayout={ukurAsal}
        pointerEvents={tangkap ? 'auto' : 'none'}
        style={StyleSheet.absoluteFill}
      >
        {tangkap && (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => akhiri('lewati')}
            accessibilityRole="button"
            accessibilityLabel={tr('Lewati petunjuk')}
          />
        )}
        {aktif && origin && t.gerak && (
          <Langkah key={`${k.n}-${k.i}`} langkah={langkah!} origin={origin} akhir={k.i === k.urutan!.length - 1} />
        )}
      </View>
    </>
  );
}

/** Memutuskan kapan bola tampil: di beranda, tanpa panel terbuka, sekali per pembukaan app. */
function PemicuBola() {
  const path = usePathname();
  const { panel, menu, tambah, lembar } = useKalender();
  const { petunjukUlang } = usePengaturan();
  const t = useTema();
  const bebas = path === '/' && !panel && !menu && !tambah && !lembar;
  useEffect(() => {
    // Pengaturan > Tampilkan ulang petunjuk: boleh tampil lagi di sesi ini.
    if (ulangTerakhir >= 0 && petunjukUlang !== ulangTerakhir) sudahSesiIni = false;
    ulangTerakhir = petunjukUlang;
  }, [petunjukUlang]);
  useEffect(() => {
    if (!t.gerak) {
      if (kd.menunggu) ubah({ menunggu: false });
      return;
    }
    if (!bebas || sudahSesiIni || kd.urutan) return;
    let batal = false;
    // Tunggu ring selesai masuk.
    const j = setTimeout(() => {
      Promise.all([AsyncStorage.getItem(KUNCI_BOLA), AsyncStorage.getItem(KUNCI_COBA)])
        .then(([a, b]) => {
          if (batal) return;
          sudahSesiIni = true;
          const kp = putuskanBola(bacaCatatan(a), bacaCoba(b), petunjukUlang, Date.now());
          if (!kp) return ubah({ menunggu: false });
          keputusan = kp;
          posAkhir = null;
          ubah({ urutan: kp.urutan, i: 0, n: kd.n + 1, menunggu: false });
        })
        .catch(() => !batal && ubah({ menunggu: false }));
    }, 1300);
    return () => {
      batal = true;
      clearTimeout(j);
    };
  }, [bebas, petunjukUlang, t.gerak]);
  return null;
}

function Langkah({
  langkah,
  origin,
  akhir,
}: {
  langkah: LangkahBola;
  origin: { x: number; y: number };
  /** Langkah terakhir: bola memudar setelahnya. */
  akhir: boolean;
}) {
  const t = useTema();
  const w = t.w;
  const { width: L, height: T } = useWindowDimensions();
  const asli = Platform.OS !== 'web';
  const x = useRef(new Animated.Value(-200)).current;
  const y = useRef(new Animated.Value(-200)).current;
  const nampak = useRef(new Animated.Value(0)).current; // opacity bola
  const tekan = useRef(new Animated.Value(0)).current; // 0..1 = bola mengecil (mengetuk)
  const riak = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let batal = false;
    let anim: Animated.CompositeAnimation | null = null;
    const jalan = (a: Animated.CompositeAnimation, lalu: () => void) => {
      anim = a;
      a.start(({ finished }) => finished && !batal && lalu());
    };
    const tm = (v: Animated.Value, ke: number, lama: number, e = halus) =>
      Animated.timing(v, { toValue: ke, duration: lama, easing: e, useNativeDriver: asli });
    /** Langkah animasi kosong yang menjalankan f (app bereaksi tepat di titik itu). */
    const panggil = (f: () => void) =>
      ({ start: (cb?: (r: { finished: boolean }) => void) => { if (!batal) f(); cb?.({ finished: true }); }, stop: () => {}, reset: () => {} }) as Animated.CompositeAnimation;
    /** Bola mengetuk; `aksi` dijalankan tepat saat bola menekan (app ikut bereaksi). */
    const ketuk = (aksi?: () => void) =>
      Animated.sequence([
        Animated.parallel([tm(tekan, 1, 110), tm(riak, 0, 0)]),
        panggil(() => aksi?.()),
        Animated.parallel([tm(tekan, 0, 160), tm(riak, 1, 400, keluar)]),
      ]);
    const lokal = (p: { x: number; y: number }) => ({ x: p.x - origin.x, y: p.y - origin.y });
    /** Bola pindah dari posisi terakhir ke titik p (atau muncul di sana bila belum ada posisi). */
    const datang = (p: { x: number; y: number }, lama: number) => {
      const a = posAkhir ? lokal(posAkhir) : null;
      const b = lokal(p);
      if (!a) {
        x.setValue(b.x);
        y.setValue(b.y);
        return tm(nampak, 1, 280);
      }
      x.setValue(a.x);
      y.setValue(a.y);
      nampak.setValue(1);
      return Animated.parallel([tm(x, b.x, lama), tm(y, b.y, lama)]);
    };
    const pudar = () => (akhir ? [tm(nampak, 0, 300)] : []);
    const selesai = (p: { x: number; y: number }) => {
      posAkhir = p;
      maju();
    };
    const tengah = (b: { x: number; y: number; w: number; h: number }) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

    (async () => {
      if (langkah === 'muncul') {
        // Bola muncul di tengah layar.
        const p = { x: origin.x + L / 2, y: origin.y + T / 2 };
        const b = lokal(p);
        x.setValue(b.x);
        y.setValue(b.y);
        jalan(Animated.sequence([tm(nampak, 1, 300), Animated.delay(150)]), () => selesai(p));
        return;
      }
      if (langkah === 'ketuk') {
        // Ketuk ring = pop-out detail wewaran benar-benar terbuka.
        const r = await ukur('ring');
        if (batal) return;
        if (!r) return maju();
        const s = r.w / BIDANG.lebar;
        const p = { x: r.x + BIDANG.cx * s, y: r.y + BIDANG.cy * s + 8 * s };
        jalan(Animated.sequence([datang(p, 380), ketuk(() => aksiBola.bukaPopout?.()), Animated.delay(450), ...pudar()]), () =>
          selesai(p),
        );
        return;
      }
      if (langkah === 'xPopout') {
        const b = await ukur('xPopout');
        if (batal) return;
        if (!b) {
          aksiBola.tutupPopout?.();
          return maju();
        }
        const p = tengah(b);
        jalan(Animated.sequence([datang(p, 420), ketuk(() => aksiBola.tutupPopout?.()), Animated.delay(200), ...pudar()]), () =>
          selesai(p),
        );
        return;
      }
      if (langkah === 'naik') {
        // Geser naik di kartu: daftar terbuka dan tergulir sampai tombol ✕ melebar jadi "Ciutkan".
        const k = await ukur('kartu');
        if (batal) return;
        if (!k) return maju();
        const p = { x: k.x + k.w / 2, y: k.y + (k.h - 18) / 2 };
        const l = lokal(p);
        jalan(
          Animated.sequence([
            datang(p, 420),
            tm(tekan, 0.6, 110),
            Animated.parallel([tm(y, l.y - 80, 480, keluar), tm(tekan, 0, 260)]),
            panggil(() => aksiBola.buka?.()),
            tm(nampak, 0, 120),
          ]),
          () => selesai({ x: p.x, y: p.y - 80 }),
        );
        return;
      }
      if (langkah === 'ciutkan') {
        const b = await ukur('x');
        if (batal) return;
        if (!b) {
          aksiBola.tutup?.();
          return maju();
        }
        const p = tengah(b);
        const a = posAkhir ? lokal(posAkhir) : lokal(p);
        x.setValue(a.x);
        y.setValue(a.y);
        jalan(
          Animated.sequence([
            Animated.parallel([tm(nampak, 1, 200), tm(x, lokal(p).x, 420), tm(y, lokal(p).y, 420)]),
            // Daftar ditutup oleh maju(): lapisan ini ikut hilang bersama Modal, jadi animasi harus selesai dulu.
            ketuk(),
          ]),
          () => selesai(p),
        );
        return;
      }
      // kalender / kembali: ketuk tab Kalender (ke mode bulan, lalu kembali ke 3 ring).
      const b = await ukur('tabKal');
      if (batal) return;
      if (!b) return maju();
      const p = tengah(b);
      if (langkah === 'kembali') {
        const l = lokal(p);
        x.setValue(l.x);
        y.setValue(l.y);
        nampak.setValue(1);
      }
      jalan(
        Animated.sequence([
          langkah === 'kembali' ? Animated.delay(80) : datang(p, 500),
          ketuk(() => aksiBola.tekanKalender?.()),
          Animated.delay(langkah === 'kalender' ? 650 : 250),
          ...pudar(),
        ]),
        () => selesai(p),
      );
    })();
    return () => {
      batal = true;
      anim?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const warnaBola = w.fg;
  const skalaTekan = tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.78] });
  const geser = [{ translateX: Animated.add(x, -UK / 2) }, { translateY: Animated.add(y, -UK / 2) }];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Riak ketukan */}
      <Animated.View
        style={[
          gaya.bola,
          {
            borderColor: warnaBola,
            borderWidth: 2,
            backgroundColor: 'transparent',
            opacity: riak.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 0.55, 0] }),
            transform: [...geser, { scale: riak.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.4] }) }],
          },
        ]}
      />
      {/* Bola: cahaya lembut + inti samar */}
      <Animated.View style={[gaya.bola, { opacity: nampak, transform: [...geser, { scale: skalaTekan }] }]}>
        <View style={[gaya.cahaya, { backgroundColor: warnaBola }]} />
        <View style={[gaya.inti, { backgroundColor: warnaBola, borderColor: warnaBola }]} />
        {/* Garis tepi kontras supaya bola tetap terlihat di atas pop-out putih (gelap) / hitam (terang). */}
        <View style={[gaya.tepi, { borderColor: w.bg }]} />
      </Animated.View>
    </View>
  );
}

const gaya = StyleSheet.create({
  bola: { position: 'absolute', left: 0, top: 0, width: UK, height: UK, borderRadius: UK / 2 },
  cahaya: { position: 'absolute', left: -8, top: -8, width: UK + 16, height: UK + 16, borderRadius: (UK + 16) / 2, opacity: 0.12 },
  inti: { width: UK, height: UK, borderRadius: UK / 2, opacity: 0.4, borderWidth: 1.5 },
  tepi: { position: 'absolute', left: -1, top: -1, width: UK + 2, height: UK + 2, borderRadius: UK / 2 + 1, borderWidth: 1.5, opacity: 0.35 },
});
