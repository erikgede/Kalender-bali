/**
 * Petunjuk gerakan "bola peraga" (pemilik 20 Des, pengganti gelembung teks): bola samar TANPA teks memperagakan satu
 * gerakan, dan app ikut bereaksi (hari berganti, pop-out terbuka, daftar kartu naik, bulan bergulir).
 * Setiap peragaan tampil paling banyak BATAS kali, satu per layar per pembukaan app, dan tidak lagi tampil setelah
 * pengguna melakukan gerakan itu sendiri. Ketuk di mana saja = peragaan berhenti dan app dikembalikan.
 *
 * Peragaan:
 * - hari:    geser ring ke kiri (hari berikutnya) lalu ke kanan (kembali).          Beranda, setelah diam sebentar.
 * - ring:    ketuk ring (pop-out terbuka) lalu ketuk ✕ (pop-out tertutup).          Beranda.
 * - kartu:   geser naik kartu rahinan (daftar terbuka) lalu daftar menutup.         Beranda.
 * - bulan:   geser naik di kalender (bulan berikutnya) lalu geser turun (kembali). Mode bulan.
 * - kembali: ketuk simbol ↩ di dock (memantul). Saat diam ~4 dtk di tanggal lain. Hanya memperagakan, tidak
 *            memindahkan tanggal yang sedang dilihat pengguna.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type HostInstance } from 'react-native';
import { useKalender } from '@/state/kalender';
import { BIDANG, useTema } from '@/tema';

export type JenisBola = 'hari' | 'ring' | 'kartu' | 'bulan' | 'kembali';
type Sasaran = 'ring' | 'kartu' | 'xPopout' | 'kembali' | 'grid';
type Ukur = { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void } | null;
type Kotak = { x: number; y: number; w: number; h: number };

export const BATAS = 2;
export const KUNCI_BOLA = 'kb-hint-bola2';
const URUTAN_BERANDA: JenisBola[] = ['hari', 'ring', 'kartu'];

/** Aksi app yang dijalankan bola (dipasang oleh beranda, mode bulan, kartu rahinan, dock). */
export const aksiBola: {
  /** Pindah ke hari ke-n dari hari ini (0 = hari ini). */
  keHari?: (n: number) => void;
  bukaPopout?: () => void;
  tutupPopout?: () => void;
  bukaDaftar?: () => void;
  tutupDaftar?: () => void;
  /** 1 = bulan berikutnya dari bulan saat peragaan mulai, 0 = kembali ke bulan itu. */
  gantiBulan?: (d: number) => void;
  pantulKembali?: () => void;
} = {};

// ---------- Penyimpanan bersama ----------

let hitungan: Partial<Record<JenisBola, number>> | null = null;
const sesiIni = new Set<string>();
let aktif: { jenis: JenisBola; n: number } | null = null;
let nomor = 0;
let pulihkan: (() => void) | null = null;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((f) => f());
const useAktif = () =>
  useSyncExternalStore(
    (f) => (pendengar.add(f), () => pendengar.delete(f)),
    () => aktif,
    () => aktif,
  );

function muat(): Promise<Partial<Record<JenisBola, number>>> {
  if (hitungan) return Promise.resolve(hitungan);
  return AsyncStorage.getItem(KUNCI_BOLA)
    .then((v) => {
      try {
        const o = v ? JSON.parse(v) : null;
        hitungan = o && typeof o === 'object' ? o : {};
      } catch {
        hitungan = {};
      }
      return hitungan!;
    })
    .catch(() => (hitungan = {}) as Partial<Record<JenisBola, number>>);
}
function simpan() {
  AsyncStorage.setItem(KUNCI_BOLA, JSON.stringify(hitungan ?? {})).catch(() => {});
}
const perlu = (j: JenisBola) => (hitungan?.[j] ?? 0) < BATAS;

/** Pengguna melakukan gerakan ini sendiri: peragaannya tidak perlu tampil lagi. */
export function catatDicoba(j: JenisBola) {
  if (aktif) return; // gerakan oleh bola sendiri
  muat().then((h) => {
    if ((h[j] ?? 0) >= BATAS) return;
    h[j] = BATAS;
    simpan();
  });
}

/** Hentikan peragaan; `batal` = disela pengguna (keadaan app dikembalikan). */
export function hentikanBola(batal = true) {
  if (!aktif) return;
  if (batal) pulihkan?.();
  pulihkan = null;
  aktif = null;
  kabari();
}

function mulai(j: JenisBola) {
  if (aktif || !hitungan || !perlu(j)) return;
  hitungan[j] = (hitungan[j] ?? 0) + 1;
  simpan();
  aktif = { jenis: j, n: ++nomor };
  kabari();
}

const sasaran: Partial<Record<Sasaran, { current: Ukur }>> = {};
/** Daftarkan view sasaran bola. */
export function useSasaranBola(nama: Sasaran, nyala = true) {
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    if (!nyala) return;
    const r = ref as unknown as { current: Ukur };
    sasaran[nama] = r;
    return () => {
      if (sasaran[nama] === r) delete sasaran[nama];
    };
  }, [nama, nyala]);
  return ref;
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

// ---------- Pemicu ----------

/** Menentukan kapan bola tampil. `lain` = sedang melihat tanggal/bulan lain (simbol ↩ menyala); `tahan` = tertutup ajakan izin. */
function PemicuBola({ lain, tahan }: { lain: boolean; tahan: boolean }) {
  const path = usePathname();
  const { panel, menu, tambah, lembar, tutupPopout, geser } = useKalender();
  const t = useTema();
  const [siap, setSiap] = useState(!!hitungan);
  useEffect(() => {
    muat().then(() => setSiap(true));
  }, []);
  // Pop-out tanggal terbuka: hanya peragaan ↩ yang boleh (dock tetap aktif di atas pop-out).
  const bebas = siap && t.gerak && (path === '/' || path === '/bulan') && !panel && !menu && !tambah && !lembar && !tahan;
  const popout = !!tutupPopout;
  useEffect(() => {
    if (!bebas || aktif || (popout && !lain)) return;
    let jenis: JenisBola | undefined;
    let jeda = 2500;
    // Di tanggal lain: tidak ada bola; simbol kalender di dock sendiri yang berdenyut (pemilik 20 Des).
    if (lain) return;
    else if (path === '/bulan') jenis = 'bulan';
    else if (geser === 0) jenis = URUTAN_BERANDA.find(perlu);
    if (!jenis || !perlu(jenis)) return;
    const kunci = jenis === 'kembali' ? 'kembali' : path;
    if (sesiIni.has(kunci)) return;
    const j = setTimeout(() => {
      sesiIni.add(kunci);
      mulai(jenis!);
    }, jeda);
    return () => clearTimeout(j);
  }, [bebas, lain, path, geser, popout]);
  // Keadaan berubah di tengah peragaan (panel terbuka, pindah layar): hentikan tanpa memulihkan.
  useEffect(() => {
    if (aktif && (!t.gerak || (path !== '/' && path !== '/bulan') || panel || menu || tambah)) hentikanBola(false);
  }, [path, panel, menu, tambah, t.gerak]);
  return null;
}

// ---------- Tampilan ----------

const UK = 34;
const keluar = Easing.bezier(0.2, 0.8, 0.2, 1);
const halus = Easing.inOut(Easing.cubic);

/** Lapisan bola di atas beranda/mode bulan dan dock (tidak menangkap ketukan). */
export function LapisBola({ lain, tahan }: { lain: boolean; tahan: boolean }) {
  const a = useAktif();
  const asal = useRef<HostInstance>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const ukurAsal = () =>
    asal.current?.measureInWindow?.((x, y) => setOrigin({ x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 }));
  return (
    <>
      <PemicuBola lain={lain} tahan={tahan} />
      <View ref={asal} onLayout={ukurAsal} pointerEvents="none" style={StyleSheet.absoluteFill}>
        {a && origin && <Peragaan key={a.n} jenis={a.jenis} origin={origin} />}
      </View>
    </>
  );
}

function Peragaan({ jenis, origin }: { jenis: JenisBola; origin: { x: number; y: number } }) {
  const { w } = useTema();
  const asli = Platform.OS !== 'web';
  const x = useRef(new Animated.Value(-200)).current;
  const y = useRef(new Animated.Value(-200)).current;
  const nampak = useRef(new Animated.Value(0)).current;
  const tekan = useRef(new Animated.Value(0)).current;
  const riak = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let batal = false;
    let anim: Animated.CompositeAnimation | null = null;
    const jalan = (a: Animated.CompositeAnimation) =>
      new Promise<boolean>((ok) => {
        anim = a;
        a.start(({ finished }) => ok(finished && !batal));
      });
    const tunggu = (ms: number) => jalan(Animated.delay(ms));
    const tm = (v: Animated.Value, ke: number, lama: number, e = halus) =>
      Animated.timing(v, { toValue: ke, duration: lama, easing: e, useNativeDriver: asli });
    const taruh = (p: { x: number; y: number }) => {
      x.setValue(p.x - origin.x);
      y.setValue(p.y - origin.y);
    };
    const pindah = (p: { x: number; y: number }, lama: number) =>
      Animated.parallel([tm(x, p.x - origin.x, lama), tm(y, p.y - origin.y, lama)]);
    const muncul = () => tm(nampak, 1, 280);
    const pudar = () => tm(nampak, 0, 300);
    /** Bola mengetuk; `aksi` jalan tepat saat bola menekan. */
    const ketuk = async (aksi?: () => void) => {
      if (!(await jalan(tm(tekan, 1, 110)))) return false;
      aksi?.();
      riak.setValue(0);
      return jalan(Animated.parallel([tm(tekan, 0, 160), tm(riak, 1, 420, keluar)]));
    };
    /** Bola menekan lalu meluncur dari a ke b; `aksi` jalan di akhir luncuran. */
    const geser = async (a: { x: number; y: number }, b: { x: number; y: number }, aksi?: () => void) => {
      taruh(a);
      if (!(await jalan(Animated.parallel([tm(nampak, 1, 220), tm(tekan, 0.6, 140)])))) return false;
      if (!(await jalan(Animated.parallel([pindah(b, 480), tm(tekan, 0, 300)])))) return false;
      aksi?.();
      return jalan(tm(nampak, 0, 200));
    };
    const tengah = (b: Kotak) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    const selesai = () => !batal && hentikanBola(false);

    (async () => {
      if (jenis === 'kembali') {
        const b = await ukur('kembali');
        if (batal) return;
        if (!b) return selesai();
        taruh(tengah(b));
        (await jalan(muncul())) && (await ketuk(() => aksiBola.pantulKembali?.())) && (await tunggu(250)) && (await jalan(pudar()));
        return selesai();
      }
      if (jenis === 'hari' || jenis === 'ring') {
        const r = await ukur('ring');
        if (batal) return;
        if (!r) return selesai();
        const s = r.w / BIDANG.lebar;
        const p = { x: r.x + BIDANG.cx * s, y: r.y + BIDANG.cy * s + 8 * s };
        if (jenis === 'hari') {
          const d = 70 * s;
          pulihkan = () => aksiBola.keHari?.(0);
          (await geser({ x: p.x + d, y: p.y }, { x: p.x - d, y: p.y }, () => aksiBola.keHari?.(1))) &&
            (await tunggu(700)) &&
            (await geser({ x: p.x - d, y: p.y }, { x: p.x + d, y: p.y }, () => aksiBola.keHari?.(0)));
          return selesai();
        }
        pulihkan = () => aksiBola.tutupPopout?.();
        taruh(p);
        if (!((await jalan(muncul())) && (await ketuk(() => aksiBola.bukaPopout?.())) && (await tunggu(900)))) return selesai();
        const xb = await ukur('xPopout');
        if (batal) return;
        if (!xb) {
          aksiBola.tutupPopout?.();
          return selesai();
        }
        (await jalan(pindah(tengah(xb), 420))) && (await ketuk(() => aksiBola.tutupPopout?.())) && (await jalan(pudar()));
        return selesai();
      }
      if (jenis === 'kartu') {
        const k = await ukur('kartu');
        if (batal) return;
        if (!k) return selesai();
        const p = { x: k.x + k.w / 2, y: k.y + k.h / 2 };
        pulihkan = () => aksiBola.tutupDaftar?.();
        if (!(await geser(p, { x: p.x, y: p.y - 90 }, () => aksiBola.bukaDaftar?.()))) return selesai();
        if (await tunggu(1300)) aksiBola.tutupDaftar?.();
        return selesai();
      }
      // bulan
      const g = await ukur('grid');
      if (batal) return;
      if (!g) return selesai();
      const c = tengah(g);
      const d = g.h * 0.25;
      pulihkan = () => aksiBola.gantiBulan?.(0);
      (await geser({ x: c.x, y: c.y + d }, { x: c.x, y: c.y - d }, () => aksiBola.gantiBulan?.(1))) &&
        (await tunggu(800)) &&
        (await geser({ x: c.x, y: c.y - d }, { x: c.x, y: c.y + d }, () => aksiBola.gantiBulan?.(0)));
      return selesai();
    })();
    return () => {
      batal = true;
      anim?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const warna = w.fg;
  const skala = tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.78] });
  const pos = [{ translateX: Animated.add(x, -UK / 2) }, { translateY: Animated.add(y, -UK / 2) }];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          gaya.bola,
          {
            borderColor: warna,
            borderWidth: 2,
            opacity: riak.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 0.55, 0] }),
            transform: [...pos, { scale: riak.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.4] }) }],
          },
        ]}
      />
      <Animated.View style={[gaya.bola, { opacity: nampak, transform: [...pos, { scale: skala }] }]}>
        <View style={[gaya.cahaya, { backgroundColor: warna }]} />
        <View style={[gaya.inti, { backgroundColor: warna, borderColor: warna }]} />
        {/* Tepi kontras supaya bola tetap terlihat di atas pop-out/bulatan kuning. */}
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
