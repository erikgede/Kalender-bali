/**
 * Petunjuk gerakan "bola peraga" (pemilik 19 Des, mockup screenshot/petunjuk-bola/revisi-2): bola ivory samar
 * memperagakan gerakan, teks menempel dan ikut ke mana bola bergerak.
 * Alur penuh: bola lahir dari titik detik & mengitari ring -> ketuk ring -> pindah ke kartu -> geser naik (daftar
 * terbuka) -> geser turun -> atau ketuk ✕ (daftar menutup) -> ketuk tab Kalender (denyut). Ketuk di mana saja = lewati.
 * Aturan kapan tampil ada di state/petunjuk-bola.ts.
 *
 * Bola digambar di dua lapisan: `akar` (di atas beranda + dock) dan `daftar` (di dalam Modal daftar kartu, karena
 * Modal selalu menutupi lapisan lain). Posisi sasaran diukur dengan measureInWindow lalu dikurangi asal lapisan.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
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

type Sasaran = 'ring' | 'kartu' | 'pegangan' | 'x' | 'tabKal';
type Ukur = { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null;
type Kotak = { x: number; y: number; w: number; h: number };

const sasaran: Partial<Record<Sasaran, { current: Ukur }>> = {};
/** Aksi daftar kartu yang dipasang KartuRahinan. */
export const aksiBola: { buka?: () => void; tutup?: () => void; terbuka?: () => boolean } = {};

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

/** true selama bola berjalan atau keputusan belum dibuat: petunjuk lama (geser ganti hari) menunggu. */
export function useBolaSibuk() {
  const k = useKeadaan();
  return k.menunggu || k.urutan !== null;
}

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

const tempatLangkah = (l: LangkahBola): 'akar' | 'daftar' => (l === 'turun' || l === 'x' ? 'daftar' : 'akar');

function akhiri(hasil: 'selesai' | 'lewati') {
  const k = keputusan;
  keputusan = null;
  posAkhir = null;
  if (hasil === 'lewati' && aksiBola.terbuka?.()) aksiBola.tutup?.();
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
  const berikut = u[lanjut];
  // Pindah lapisan: buka/tutup daftar kartu dulu, tunggu animasinya.
  if (kini === 'naik' && berikut === 'turun') {
    aksiBola.buka?.();
    ubah({ i: -1 });
    setTimeout(() => kd.urutan && ubah({ i: lanjut }), 650);
    return;
  }
  if (kini === 'x' && berikut === 'kalender') {
    aksiBola.tutup?.();
    ubah({ i: -1 });
    setTimeout(() => kd.urutan && ubah({ i: lanjut }), 350);
    return;
  }
  ubah({ i: lanjut });
}

// ---------- Tampilan ----------

const UK = 34; // diameter bola
const JARAK_LABEL = 30;
const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);
const halus = Easing.inOut(Easing.cubic);

type Sisi = 'a' | 'b' | 'l' | 'r';
const TEKS: Record<LangkahBola, { teks?: string; sisi: Sisi }> = {
  putar: { sisi: 'b' },
  ketuk: { teks: 'Ketuk untuk melihat detail wewaran', sisi: 'b' },
  pindah: { teks: 'Ketuk untuk melihat detail wewaran', sisi: 'l' },
  naik: { teks: 'Geser naik untuk membuka', sisi: 'a' },
  turun: { teks: 'Geser turun untuk menutup', sisi: 'r' },
  x: { teks: 'Atau ketuk ✕ untuk menutup', sisi: 'l' },
  kalender: { teks: 'Ketuk untuk mode bulan', sisi: 'a' },
};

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
          <Langkah key={`${k.n}-${k.i}`} langkah={langkah!} origin={origin} pertama={k.i === 0} mini={k.urutan!.length === 1} />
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
  pertama,
  mini,
}: {
  langkah: LangkahBola;
  origin: { x: number; y: number };
  pertama: boolean;
  mini: boolean;
}) {
  const t = useTema();
  const w = t.w;
  const { width: L } = useWindowDimensions();
  const asli = Platform.OS !== 'web';
  const x = useRef(new Animated.Value(-200)).current;
  const y = useRef(new Animated.Value(-200)).current;
  const nampak = useRef(new Animated.Value(0)).current; // opacity bola
  const tekan = useRef(new Animated.Value(0)).current; // 0..1 = bola mengecil (mengetuk)
  const riak = useRef(new Animated.Value(0)).current;
  const label = useRef(new Animated.Value(0)).current;
  const denyut = useRef(new Animated.Value(0)).current;
  const [orbit, setOrbit] = useState<{ cx: number; cy: number; R: number; a0: number } | null>(null);
  const sudut = useRef(new Animated.Value(0)).current;
  const [lebarLabel, setLebarLabel] = useState(0);
  const [lewatiY, setLewatiY] = useState<number | null>(null);
  const [denyutPos, setDenyutPos] = useState<{ x: number; y: number } | null>(null);
  const info = TEKS[langkah];

  useEffect(() => {
    let batal = false;
    let anim: Animated.CompositeAnimation | null = null;
    const jalan = (a: Animated.CompositeAnimation, lalu: () => void) => {
      anim = a;
      a.start(({ finished }) => finished && !batal && lalu());
    };
    const tm = (v: Animated.Value, ke: number, lama: number, e = halus) =>
      Animated.timing(v, { toValue: ke, duration: lama, easing: e, useNativeDriver: asli });
    const ketukSekali = () =>
      Animated.sequence([
        Animated.parallel([tm(tekan, 1, 110), tm(riak, 0, 0)]),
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
        return tm(nampak, 1, 300);
      }
      x.setValue(a.x);
      y.setValue(a.y);
      nampak.setValue(1);
      return Animated.parallel([tm(x, b.x, lama), tm(y, b.y, lama)]);
    };
    const selesai = (akhir: { x: number; y: number }) => {
      posAkhir = akhir;
      maju();
    };

    (async () => {
      if (langkah === 'putar' || langkah === 'ketuk') {
        const r = await ukur('ring');
        if (batal) return;
        if (!r) return maju();
        const s = r.w / BIDANG.lebar;
        const cx = r.x + BIDANG.cx * s;
        const cy = r.y + BIDANG.cy * s;
        const kartu = await ukur('kartu');
        if (batal) return;
        setLewatiY(kartu ? kartu.y - origin.y - 26 : r.y + r.h - origin.y + 8);
        if (langkah === 'putar') {
          // Mulai di titik detik merah (r 177 satuan bidang), lalu satu putaran penuh searah jarum jam.
          const a0 = ((Date.now() % 60_000) / 60_000) * 2 * Math.PI - Math.PI / 2;
          const R = 177 * s;
          setOrbit({ cx: cx - origin.x, cy: cy - origin.y, R, a0 });
          sudut.setValue(0);
          jalan(Animated.sequence([tm(nampak, 1, 350), Animated.delay(100), tm(sudut, 1, 1800, Easing.inOut(Easing.sin))]), () =>
            selesai({ x: cx + R * Math.cos(a0), y: cy + R * Math.sin(a0) }),
          );
          return;
        }
        const p = { x: cx, y: cy + 8 * s };
        jalan(
          Animated.sequence([
            datang(p, 520),
            ketukSekali(),
            tm(label, 1, 220),
            Animated.delay(120),
            ketukSekali(),
            Animated.delay(mini ? 1400 : 900),
            ...(mini ? [Animated.parallel([tm(nampak, 0, 300), tm(label, 0, 300)])] : []),
          ]),
          () => selesai(p),
        );
        return;
      }
      if (langkah === 'pindah' || langkah === 'naik') {
        const k = await ukur('kartu');
        if (batal) return;
        if (!k) return maju();
        const p = { x: k.x + k.w / 2, y: k.y + (k.h - 18) / 2 };
        if (langkah === 'pindah') {
          label.setValue(1);
          jalan(Animated.parallel([datang(p, 800), tm(label, 0, 800)]), () => selesai(p));
          return;
        }
        const l = lokal(p);
        const sekali = () =>
          Animated.sequence([
            tm(tekan, 0.6, 120),
            Animated.parallel([tm(y, l.y - 72, 620, keluar), tm(tekan, 0, 300)]),
            Animated.delay(120),
            tm(nampak, 0, 160),
            tm(y, l.y, 0),
            tm(nampak, 1, 180),
          ]);
        jalan(
          Animated.sequence([
            datang(p, 400),
            tm(label, 1, 220),
            sekali(),
            sekali(),
            ...(mini ? [Animated.delay(300), Animated.parallel([tm(nampak, 0, 300), tm(label, 0, 300)])] : []),
          ]),
          () => selesai(p),
        );
        return;
      }
      if (langkah === 'turun') {
        const g = await ukur('pegangan');
        if (batal) return;
        if (!g) return maju();
        const p = { x: g.x + g.w / 2, y: g.y + g.h / 2 };
        const l = lokal(p);
        const sekali = () =>
          Animated.sequence([
            tm(tekan, 0.6, 120),
            Animated.parallel([tm(y, l.y + 90, 620, keluar), tm(tekan, 0, 300)]),
            Animated.delay(120),
            tm(nampak, 0, 160),
            tm(y, l.y, 0),
            tm(nampak, 1, 180),
          ]);
        jalan(Animated.sequence([datang(p, 450), tm(label, 1, 220), sekali(), sekali()]), () => selesai(p));
        return;
      }
      if (langkah === 'x') {
        const b = await ukur('x');
        if (batal) return;
        if (!b) return maju();
        const p = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
        jalan(
          Animated.sequence([datang(p, 600), tm(label, 1, 220), ketukSekali(), Animated.delay(120), ketukSekali(), Animated.delay(400)]),
          () => selesai(p),
        );
        return;
      }
      // kalender
      const b = await ukur('tabKal');
      if (batal) return;
      if (!b) return maju();
      const p = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      setDenyutPos(lokal(p));
      const satuDenyut = () => Animated.sequence([tm(denyut, 0, 0), tm(denyut, 1, 950, keluar), Animated.delay(150)]);
      jalan(
        Animated.sequence([
          datang(p, 800),
          tm(label, 1, 220),
          ketukSekali(),
          Animated.parallel([Animated.sequence([satuDenyut(), satuDenyut()]), Animated.sequence([Animated.delay(250), ketukSekali()])]),
          Animated.parallel([tm(nampak, 0, 350), tm(label, 0, 350)]),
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

  // Posisi bola: orbit (langkah putar) atau x/y.
  const N = 48;
  const posX = useMemo(
    () =>
      orbit
        ? sudut.interpolate({
            inputRange: Array.from({ length: N + 1 }, (_, i) => i / N),
            outputRange: Array.from({ length: N + 1 }, (_, i) => orbit.cx + orbit.R * Math.cos(orbit.a0 + (2 * Math.PI * i) / N)),
          })
        : x,
    [orbit, sudut, x],
  );
  const posY = useMemo(
    () =>
      orbit
        ? sudut.interpolate({
            inputRange: Array.from({ length: N + 1 }, (_, i) => i / N),
            outputRange: Array.from({ length: N + 1 }, (_, i) => orbit.cy + orbit.R * Math.sin(orbit.a0 + (2 * Math.PI * i) / N)),
          })
        : y,
    [orbit, sudut, y],
  );

  // Label menempel pada bola; dijepit supaya tetap di dalam layar.
  const W = lebarLabel;
  const H = 30;
  const tepi = 8;
  const jepit = (v: Animated.AnimatedInterpolation<number> | Animated.Value, geser: number, min: number, max: number) =>
    (v as Animated.Value).interpolate({ inputRange: [min - geser, max - geser], outputRange: [min, max], extrapolate: 'clamp' });
  const sisi = info.sisi;
  const labelX =
    sisi === 'l'
      ? jepit(posX, -(JARAK_LABEL + W), tepi, L - tepi - W)
      : sisi === 'r'
        ? jepit(posX, JARAK_LABEL, tepi, L - tepi - W)
        : jepit(posX, -W / 2, tepi, L - tepi - W);
  const labelY = Animated.add(posY, sisi === 'a' ? -(JARAK_LABEL + H) : sisi === 'b' ? JARAK_LABEL : -H / 2);

  const warnaBola = w.fg;
  const skalaTekan = tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.78] });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {lewatiY !== null && (langkah === 'putar' || langkah === 'ketuk') && !mini && (
        <Text style={[gaya.lewati, { top: lewatiY, color: w.fg }]}>{tr('Ketuk di mana saja untuk lewati')}</Text>
      )}
      {denyutPos && (
        <Animated.View
          style={[
            gaya.denyut,
            {
              borderColor: w.amber,
              left: denyutPos.x - 18,
              top: denyutPos.y - 18,
              opacity: denyut.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.8, 0] }),
              transform: [{ scale: denyut.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.9] }) }],
            },
          ]}
        />
      )}
      {/* Riak ketukan */}
      <Animated.View
        style={[
          gaya.bola,
          {
            borderColor: warnaBola,
            borderWidth: 2,
            backgroundColor: 'transparent',
            opacity: riak.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 0.55, 0] }),
            transform: [
              { translateX: Animated.add(posX, -UK / 2) },
              { translateY: Animated.add(posY, -UK / 2) },
              { scale: riak.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.4] }) },
            ],
          },
        ]}
      />
      {/* Bola: cahaya lembut + inti samar */}
      <Animated.View
        style={[
          gaya.bola,
          {
            opacity: nampak,
            transform: [
              { translateX: Animated.add(posX, -UK / 2) },
              { translateY: Animated.add(posY, -UK / 2) },
              { scale: skalaTekan },
            ],
          },
        ]}
      >
        <View style={[gaya.cahaya, { backgroundColor: warnaBola }]} />
        <View style={[gaya.inti, { backgroundColor: warnaBola, borderColor: warnaBola }]} />
      </Animated.View>
      {info.teks && (
        <Animated.View
          onLayout={(e) => setLebarLabel(e.nativeEvent.layout.width)}
          style={[
            gaya.label,
            {
              backgroundColor: t.terang ? w.fg : '#0B0B0D',
              borderColor: w.amber,
              opacity: W ? Animated.multiply(label, nampak) : 0,
              transform: [{ translateX: labelX }, { translateY: labelY }],
            },
          ]}
        >
          <Text style={[gaya.teksLabel, { color: t.terang ? w.bg : w.amber }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
            {tr(info.teks)}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const gaya = StyleSheet.create({
  bola: { position: 'absolute', left: 0, top: 0, width: UK, height: UK, borderRadius: UK / 2 },
  cahaya: { position: 'absolute', left: -8, top: -8, width: UK + 16, height: UK + 16, borderRadius: (UK + 16) / 2, opacity: 0.12 },
  inti: { width: UK, height: UK, borderRadius: UK / 2, opacity: 0.4, borderWidth: 1.5 },
  label: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 30,
    paddingHorizontal: 14,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
  },
  teksLabel: { fontSize: 13, fontWeight: '600' },
  lewati: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 12, opacity: 0.5 },
  denyut: { position: 'absolute', width: 36, height: 36, borderRadius: 18, borderWidth: 2 },
});
