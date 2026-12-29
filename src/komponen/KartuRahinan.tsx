import { useEffect, useMemo, useRef, useState } from "react";
import { aksiBola, catatDicoba, useSasaranBola } from "./BolaPeraga";
import { usePathname } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  useWindowDimensions,
  Animated,
  type HostInstance,
  type LayoutChangeEvent,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hitungHari, tambahHari, type HariBali, type Tanggal } from "@/mesin";
import { useGaya, useTema, type Tema } from "@/tema";
import { useEja, usePengaturan } from "@/state/pengaturan";
import { useKalender } from "@/state/kalender";
import { useMilik, type ItemMilik } from "@/state/milik";
import { LembarRahinan } from "./LembarRahinan";
import { Simbol, simbolLibur, type JenisSimbol } from "./Simbol";
import { SPONSOR_TAMPIL } from "@/toko";
import { RuangSponsor } from "./RuangSponsor";
import { kotakDock } from "./Dock";
import Svg, { Path } from "react-native-svg";
import { useGetar } from "@/getar";
import { kunciPenjelasan } from "@/penjelasan/isi";
import { SEMUA_ORIENTASI, TINGGI_DOCK_MENDATAR, useTataLetak } from "@/tata-letak";
import { LAMA_KARTU, LEWAT_KARTU, SNAP_KARTU, pegas } from "@/gerak";
import { bahasaAktif, namaBulanPendek, namaHari, tr } from "@/bahasa";

export function labelTanggal(h: HariBali) {
  const d = new Date(
    Date.UTC(h.tanggal.tahun, h.tanggal.bulan - 1, h.tanggal.hari),
  );
  return bahasaAktif() === "en"
    ? `${namaHari(d.getUTCDay())}, ${namaBulanPendek(h.tanggal.bulan - 1)} ${h.tanggal.hari}`
    : `${namaHari(d.getUTCDay())}, ${h.tanggal.hari} ${namaBulanPendek(h.tanggal.bulan - 1)}`;
}

export interface Acara {
  nama: string;
  sub: string;
  /**
   * 'rahinan' = kartu rahinan (boleh berlabel libur), 'libur' = kartu libur nasional/cuti bersama saja,
   * 'otonan'/'piodalan' = otonan atau piodalan pura yang disimpan pengguna (Otonan dan odalan saya).
   */
  jenis: "rahinan" | "libur" | "otonan" | "piodalan";
  /** Label merah bila hari itu libur nasional atau cuti bersama. */
  libur?: "Libur nasional" | "Cuti bersama";
  /** Simbol kartu (8 simbol, keputusan pemilik 18 Des). */
  simbol: JenisSimbol;
}

/**
 * Rahinan + libur pada satu hari, untuk tumpukan kartu. Libur yang sama dengan rahinan (mis. Nyepi)
 * tidak dibuat kartu kedua: kartu rahinannya diberi label libur.
 */
export function acaraHari(
  x: HariBali,
  denganLibur: boolean,
  sub: string,
  milik: ItemMilik[] = [],
): Acara[] {
  const out: Acara[] = x.rahinan.map((r) => ({
    nama: r.nama,
    sub,
    jenis: "rahinan",
    simbol: /^Purnama/.test(r.nama) ? "purnama" : /^Tilem/.test(r.nama) ? "tilem" : r.jenis === "hari-raya" ? "hari-raya" : "rahinan",
  }));
  // Otonan & piodalan milik pengguna (berulang tiap 210 hari) ikut tampil di kartu, setelah rahinan hari itu.
  for (const m of milik)
    if (m.indeks === x.pawukon.indeks) {
      const otonan = m.jenis === "otonan";
      out.push({
        nama: `${tr(otonan ? "Otonan" : "Piodalan")} ${m.nama}`,
        sub,
        jenis: otonan ? "otonan" : "piodalan",
        simbol: otonan ? "otonan" : "piodalan",
      });
    }
  if (!denganLibur) return out;
  for (const l of x.libur) {
    const label = l.cutiBersama ? "Cuti bersama" : "Libur nasional";
    const sama = out.find(
      (a) =>
        a.jenis === "rahinan" &&
        l.nama.toLowerCase().includes(a.nama.toLowerCase()),
    );
    if (sama) {
      if (sama.libur !== "Libur nasional") sama.libur = label;
    } else if (!out.some((a) => a.jenis === "libur" && a.nama === l.nama)) {
      out.push({ nama: l.nama, sub, jenis: "libur", libur: label, simbol: simbolLibur(l.nama) });
    } else if (!l.cutiBersama) {
      const a = out.find((b) => b.jenis === "libur" && b.nama === l.nama);
      if (a) a.libur = "Libur nasional";
    }
  }
  return out;
}

interface Props {
  hari: HariBali;
  geser: number;
  /** Di mode bulan: tombol lembar = "Lihat ring" (bukan "Lihat di kalender"). */
  lihatRing?: boolean;
}

/** Jumlah kartu di daftar yang dibuka: 11 rahinan/libur + sponsor di urutan 2 dan urutan terakhir. */
export const MAKS_KARTU = 13;
const MAKS_ACARA = MAKS_KARTU - 2;
/** Kira-kira tinggi kartu + jarak, untuk animasi lapisan yang mengembang. */
const TINGGI_LAPIS = 86;
/** Perkiraan tinggi satu kartu di daftar (untuk menggulir otomatis sampai ~3,5 kartu terlihat). */
const TINGGI_KARTU = 82;
/** Kartu yang dipasang saat tumpukan mulai mengembang (3,5 terlihat + 2 lapis bawah); sisanya setelah gerak selesai. */
const KARTU_AWAL = 6;
/** Kartu teratas saat terbuka punya garis pegangan, jadi isinya 9 px lebih rendah daripada kartu tertutup. */
const RUANG_PEGANGAN = 9;
/** Petunjuk "geser garis ke bawah untuk menutup" (pemilik 18 Des): tampil sampai daftar pernah ditutup dengan geser. */
const KUNCI_TUTUP = "kb-hint-tutup-kartu";
const KUNCI_HARI_INI = "kb-hint-hari-ini";

/** Pil kuning "Hari ini"; selama `kedip`, berdenyut halus (membesar + berkilau) sampai kartunya diketuk. */
function PilHariIni({ kedip, gaya }: { kedip: boolean; gaya: { hariIni: object; hariIniTeks: object } }) {
  const t = useTema();
  const denyut = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!kedip || !t.gerak) {
      denyut.setValue(0);
      return;
    }
    const asli = Platform.OS !== "web";
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(denyut, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: asli }),
        Animated.timing(denyut, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: asli }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [kedip, t.gerak]);
  return (
    <Animated.View
      style={[
        gaya.hariIni,
        {
          opacity: denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] }),
          transform: [{ scale: denyut.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
        },
      ]}
    >
      <Text style={gaya.hariIniTeks}>{tr("Hari ini")}</Text>
    </Animated.View>
  );
}

type Butir =
  | { jenis: "acara"; x: Acara; j: number; kapan: string }
  | { jenis: "sponsor"; kunci: string };

/**
 * Daftar kartu (maks 13): rahinan/libur mulai hari itu (atau yang berikutnya). Sponsor pertama setelah semua kartu
 * hari itu (bila hari itu ada rahinan/libur) atau di urutan 2 (bila tidak); sponsor kedua di urutan terakhir.
 * Ruang sponsor tetap ada walau kosong, supaya jumlah kartu & tata letak tidak berubah (kecuali di iPhone, lihat src/toko.ts).
 */
export function daftarKartu(
  hari: HariBali,
  awal: { isi: Acara[]; k: number; kapan: string },
  indikatorLibur: boolean,
  milik: ItemMilik[] = [],
): Butir[] {
  if (!awal.isi.length) return [];
  const acara: Butir[] = awal.isi
    .slice(0, MAKS_ACARA)
    .map((x) => ({ jenis: "acara", x, j: awal.k, kapan: awal.kapan }));
  for (let j = awal.k + 1; acara.length < MAKS_ACARA && j <= awal.k + 400; j++) {
    const h = hitungHari(tambahHari(hari.tanggal as Tanggal, j));
    const a = acaraHari(h, indikatorLibur, `${labelTanggal(h)} · ${h.wewaran[6]} ${h.wewaran[4]}`, milik);
    const kapan = j === 1 ? tr("Besok") : tr("{n} hari lagi", { n: j });
    for (const x of a) {
      if (acara.length >= MAKS_ACARA) break;
      acara.push({ jenis: "acara", x, j, kapan });
    }
  }
  if (!SPONSOR_TAMPIL) return acara;
  // Ada rahinan/libur pada hari itu: semua kartu hari itu dulu (1-4), baru sponsor. Tidak ada: sponsor di urutan 2.
  const depan = awal.k === 0 ? Math.min(awal.isi.length, MAKS_ACARA) : 1;
  return [
    ...acara.slice(0, depan),
    { jenis: "sponsor", kunci: "s1" },
    ...acara.slice(depan),
    { jenis: "sponsor", kunci: "s2" },
  ];
}

/**
 * Kartu rahinan di bawah ring, melayang seperti notifikasi iOS.
 * Tertutup: satu kartu + 2 lapis tipis. Ketuk: tumpukan mengembang di tempat (rahinan, sponsor, rahinan berikutnya),
 * lalu bisa digulir ke atas melewati ring (ring memudar) sampai 13 kartu. Tutup = ketuk latar pudar (mis. area dock) atau geser garis pegangan ke bawah; tombol Ciutkan dihapus (pemilik 19 Des).
 * Aturannya sama di HP tegak, HP mendatar, dan web lebar.
 */
export function KartuRahinan({ hari, geser, lihatRing }: Props) {
  const [buka, setBuka] = useState(false);
  const [posisi, setPosisi] = useState<{ x: number; y: number; w: number } | null>(null);
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const bhs = bahasaAktif();
  const sisi = useSafeAreaInsets();
  const bawah = sisi.bottom;
  const { mendatar, kiri } = useTataLetak();
  const { width: lebarLayar, height: tinggiLayar } = useWindowDimensions();
  const { indikatorLibur, petunjukUlang } = usePengaturan();
  const { lembar, setLembar, bukaFitur } = useKalender();
  const { daftar: milik } = useMilik();
  // Layar lain terbuka (mis. alarm Tri Sandya): daftar ini Modal di atas semua layar, jadi harus ikut tertutup.
  const jalur = usePathname();
  useEffect(() => tutupLangsung(), [jalur]);
  // Tertutup tanpa gerak (pindah layar).
  const tutupLangsung = () => {
    terbuka.current = false;
    menutup.current = false;
    setBuka(false);
  };
  const acuan = useRef<HostInstance>(null);
  const gulir = useRef(new Animated.Value(0)).current;
  const [letakButir, setLetakButir] = useState<Record<number, { y: number; h: number }>>({});
  const gulirRef = useRef<{ scrollTo: (o: { y: number; animated?: boolean }) => void } | null>(null);
  // Daftar memudar dulu saat ditutup: tanpa ini, isi daftar (sampai "Lihat Rahinan setahun") sempat terlihat
  // sepersekian detik sebelum Modal hilang.
  const pudar = useRef(new Animated.Value(1)).current;
  const menutup = useRef(false);
  const [pulih, setPulih] = useState(false); // kartu tertutup tampil lagi selama daftar memudar
  const getar = useGetar();
  const [penuh, setPenuh] = useState(false); // semua kartu terpasang (setelah gerak buka selesai)
  // HP diputar saat daftar terbuka (temuan 16 Des, iOS & Android): posisi kartu yang diukur sebelum diputar sudah
  // basi, jadi kartu jatuh di luar layar dan ✕ naik ke atas. Ukur ulang setelah tata letak baru selesai.
  const ukurUlang = () => {
    acuan.current?.measureInWindow?.((x, y, lebar) => {
      if (Number.isFinite(y) && lebar > 0) setPosisi({ x, y, w: lebar });
    });
  };
  useEffect(() => {
    if (!buka) return;
    const a = setTimeout(ukurUlang, 60);
    const b = setTimeout(ukurUlang, 400); // sesudah pudar putar (~0,24 dtk) & animasi rotasi OS
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lebarLayar, tinggiLayar]);
  const [perluTutup, setPerluTutup] = useState(false);
  // Pil "Hari ini" berkedip halus sampai pengguna mengetuk kartunya (sekali per hari; pemilik 18 Des).
  const kunciHariIni = geser === 0 ? `${hari.tanggal.tahun}-${hari.tanggal.bulan}-${hari.tanggal.hari}` : "";
  const [hariIniDilihat, setHariIniDilihat] = useState<string | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KUNCI_HARI_INI)
      .then((v) => setHariIniDilihat(v ?? ""))
      .catch(() => setHariIniDilihat(""));
  }, []);
  const kedipHariIni = !!kunciHariIni && hariIniDilihat !== null && hariIniDilihat !== kunciHariIni;
  const tandaiHariIni = () => {
    if (!kedipHariIni) return;
    setHariIniDilihat(kunciHariIni);
    AsyncStorage.setItem(KUNCI_HARI_INI, kunciHariIni).catch(() => {});
  };
  useEffect(() => {
    let batal = false;
    AsyncStorage.getItem(KUNCI_TUTUP)
      .then((v) => !batal && setPerluTutup(!v || +v < petunjukUlang))
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [petunjukUlang]);
  const sudahTutupGeser = useRef(() => {});
  sudahTutupGeser.current = () => {
    if (!perluTutup) return;
    setPerluTutup(false);
    AsyncStorage.setItem(KUNCI_TUTUP, String(Date.now())).catch(() => {});
  };
  // Satu nilai untuk seluruh gerak buka/tutup (pemilik 29 Des): `turun` = jarak daftar dari posisi terbukanya.
  // 0 = terbuka, `rentang.tutup` = kartu teratas tepat di atas kartu tertutup. Jari, buka, dan tutup memakai nilai
  // yang sama, jadi tumpukan mengikuti jari dan bisa dibalik di tengah jalan. 146 px pertama dari posisi tertutup
  // membuka lipatan tumpukan; dilepas = memantul 7 px lalu diam. Sepenuhnya di JS (bercampur dengan `gulir`).
  const turun = useRef(new Animated.Value(0)).current;
  const rentang = useRef({ tutup: SNAP_KARTU, skala: 1 });
  const posGulir = useRef(0);
  const terbuka = useRef(false);
  const keTujuan = (ke: number, selesai?: () => void) => {
    turun.stopAnimation((dari) => {
      const jarak = Math.abs(ke - dari);
      if (jarak < 1) {
        turun.setValue(ke);
        return selesai?.();
      }
      Animated.timing(turun, {
        toValue: ke,
        duration: LAMA_KARTU,
        easing: pegas(LEWAT_KARTU / Math.max(jarak, LEWAT_KARTU * 4)),
        useNativeDriver: false,
      }).start(({ finished }) => finished && selesai?.());
    });
  };
  const keTujuanRef = useRef(keTujuan);
  keTujuanRef.current = keTujuan;
  const tutupRef = useRef<() => void>(() => {});
  // Bola peraga (pemilik 20 Des): sasaran geser naik kartu di beranda.
  const sasaranKartu = useSasaranBola("kartu", !lihatRing);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, g) =>
          !menutup.current && posGulir.current <= 2 && g.dy > 8 && g.dy > Math.abs(g.dx) * 1.2,
        onPanResponderMove: (_, g) => turun.setValue(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 70 || g.vy > 0.5) {
            sudahTutupGeser.current();
            tutupRef.current();
          }
          else keTujuanRef.current(0);
        },
        onPanResponderTerminate: () => keTujuanRef.current(0),
      }),
    [turun],
  );

  // Geser kartu teratas ke ATAS = tumpukan mengembang mengikuti jari (pemilik 29 Des); ketuk tetap bisa.
  // Daftar (Modal) baru siap beberapa milidetik setelah jari bergerak: posisi & lepasnya jari dicatat lalu dikejar.
  const seret = useRef<{ naik: number; lepas: null | "buka" | "tutup"; siap: boolean } | null>(null);
  const bukaRef = useRef<(seret?: boolean) => void>(() => {});
  const ikutJari = useRef(() => {});
  ikutJari.current = () => {
    const j = seret.current;
    if (!j?.siap) return;
    if (j.lepas) {
      seret.current = null;
      if (j.lepas === "buka") {
        getar("ketuk");
        keTujuan(0, () => setPenuh(true));
      } else tutupRef.current();
      return;
    }
    const { tutup: t0, skala } = rentang.current;
    turun.setValue(Math.max(-LEWAT_KARTU, Math.min(t0, t0 - j.naik / Math.max(0.5, skala))));
  };
  const panBuka = useMemo(() => {
    const naik = (_: unknown, g: { dx: number; dy: number }) =>
      !terbuka.current && g.dy < -10 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2;
    const lepas = (ke: "buka" | "tutup") => {
      if (!seret.current) return;
      seret.current.lepas = ke;
      ikutJari.current();
    };
    return PanResponder.create({
      onMoveShouldSetPanResponder: naik,
      onMoveShouldSetPanResponderCapture: naik,
      onPanResponderGrant: () => {
        seret.current = { naik: 0, lepas: null, siap: false };
        bukaRef.current(true);
      },
      onPanResponderMove: (_, g) => {
        if (!seret.current) return;
        seret.current.naik = -g.dy;
        ikutJari.current();
      },
      // Lewat setengah jarak snap atau dilempar ke atas = buka; dilempar balik ke bawah = tutup.
      onPanResponderRelease: (_, g) => lepas(g.vy < -0.3 || (g.dy < -SNAP_KARTU / 2 && g.vy < 0.3) ? "buka" : "tutup"),
      onPanResponderTerminate: () => lepas("buka"),
    });
  }, []);

  const { judul, kapan, isi, k } = useMemo(() => {
    const ini = acaraHari(
      hari,
      indikatorLibur,
      `${hari.wewaran[6]} ${hari.wewaran[4]}, wuku ${hari.wuku}`,
      milik,
    );
    if (ini.length) {
      const adaRahinan = ini.some((a) => a.jenis !== "libur");
      return {
        judul:
          geser === 0
            ? tr(adaRahinan ? "Rahinan hari ini" : "Libur hari ini")
            : tr(adaRahinan ? "Rahinan {tgl}" : "Libur {tgl}", {
                tgl: labelTanggal(hari),
              }),
        kapan: geser === 0 ? tr("Hari ini") : labelTanggal(hari),
        isi: ini,
        k: 0,
      };
    }
    for (let k = 1; k <= 60; k++) {
      const x = hitungHari(tambahHari(hari.tanggal as Tanggal, k));
      const a = acaraHari(
        x,
        indikatorLibur,
        `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`,
        milik,
      );
      if (a.length)
        return {
          judul: tr(
            a.some((b) => b.jenis !== "libur") ? "Rahinan berikutnya" : "Libur berikutnya",
          ),
          kapan: k === 1 ? tr("Besok") : tr("{n} hari lagi", { n: k }),
          isi: a,
          k,
        };
    }
    return { judul: "", kapan: "", isi: [] as Acara[], k: 0 };
  }, [hari, geser, bhs, indikatorLibur, milik]);

  // Daftar lengkap hanya dihitung saat dibuka (hemat saat ganti hari).
  const daftar = useMemo(
    () => (buka ? daftarKartu(hari, { isi, k, kapan }, indikatorLibur, milik) : []),
    [buka, hari, isi, k, kapan, indikatorLibur, milik],
  );

  if (!isi.length) return null;

  const selesaiTutup = () => {
    menutup.current = false;
    terbuka.current = false;
    setBuka(false);
    setPulih(false);
  };
  const tutup = () => {
    if (menutup.current) return;
    if (lembar?.dariDaftar) setLembar(null);
    if (!t.gerak) return selesaiTutup();
    menutup.current = true;
    // Daftar yang sudah digulir: jaraknya ditambah sejauh gulirannya, jadi kartu teratas tetap mendarat di tempatnya.
    const { tutup: t0, skala } = rentang.current;
    if (skala < 0.5) gulirRef.current?.scrollTo({ y: 0, animated: true });
    keTujuan(t0 + (skala < 0.5 ? 0 : posGulir.current / skala), selesaiTutup);
    // Serah terima ke kartu tertutup di posisi yang sama, memudar di akhir gerak.
    setTimeout(() => {
      if (!menutup.current) return;
      setPulih(true);
      Animated.timing(pudar, { toValue: 0, duration: 120, easing: Easing.linear, useNativeDriver: Platform.OS !== "web" }).start();
    }, LAMA_KARTU - 130);
  };
  tutupRef.current = tutup;
  const bukaDaftar = (denganJari = false) => {
    if (terbuka.current) return;
    terbuka.current = true;
    catatDicoba("kartu");
    tandaiHariIni();
    if (!denganJari) seret.current = null;
    const mulai = (pos: typeof posisi) => {
      const l = hitungLetak(pos);
      rentang.current = l.rentang;
      turun.setValue(t.gerak || denganJari ? l.rentang.tutup : 0);
      posGulir.current = 0;
      gulir.setValue(0);
      pudar.setValue(1);
      menutup.current = false;
      setPosisi(pos);
      setPenuh(!t.gerak);
      setPulih(false);
      setBuka(true);
      if (!denganJari) getar("ketuk");
      // Gerak dimulai setelah kartu terpasang, supaya bingkai pertamanya tidak terlewat.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (denganJari) {
            if (seret.current) seret.current.siap = true;
            ikutJari.current();
          } else if (t.gerak && !menutup.current) keTujuan(0, () => setPenuh(true));
        }),
      );
    };
    if (acuan.current?.measureInWindow)
      acuan.current.measureInWindow((x, y, lebar) => mulai(Number.isFinite(y) && lebar > 0 ? { x, y, w: lebar } : null));
    else mulai(null);
  };
  bukaRef.current = bukaDaftar;
  if (!lihatRing) {
    aksiBola.bukaDaftar = () => bukaDaftar();
    aksiBola.tutupDaftar = tutup;
  }
  const bukaLembar = (x: Acara, j: number) => {
    tandaiHariIni();
    // Otonan/piodalan milik pengguna tidak punya lembar penjelasan: buka daftar "Otonan dan odalan saya".
    if (x.jenis === "otonan" || x.jenis === "piodalan") {
      tutupLangsung();
      bukaFitur("/fitur/saya", null);
      return;
    }
    // Daftar tetap terbuka di belakang lembar; tutup lembar = kembali ke kartu yang sama (pemilik 18 Des).
    setLembar({
      dariDaftar: true,
      tutupDaftar: tutupLangsung,
      nama: x.nama,
      kunci: x.jenis === "libur" ? kunciPenjelasan(x.nama, true) : undefined,
      tanggal: tambahHari(hari.tanggal as Tanggal, j),
      libur: x.libur,
      lihatRing,
    });
  };

  const kartu = (x: Acara, kapanIni: string, bayang?: boolean, pegangan?: boolean, ruangLainnya?: boolean) => (
    <View style={[gaya.kartu, bayang && gaya.bayang, pegangan && { paddingTop: 20 }]}>
      {/* Garis pegangan di dalam kartu teratas (seperti Cari/Pengaturan/Tambah): geser ke bawah untuk menutup. */}
      {pegangan && <View style={gaya.peganganKartu} />}
      {/* Simbol besar di kiri, setinggi isi kartu (permintaan pemilik 18 Des: "full 1 slide"). */}
      <View style={gaya.barisIsi}>
      <View style={gaya.lencana}>
        <Simbol jenis={x.simbol} ukuran={44} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
      <View style={gaya.kepala}>
        <Text style={gaya.label}>
          {x.jenis === "libur"
            ? tr(x.libur ?? "Libur nasional").toUpperCase()
            : x.jenis === "otonan"
              ? tr("Otonan").toUpperCase()
              : x.jenis === "piodalan"
                ? tr("Piodalan").toUpperCase()
                : tr("RAHINAN")}
        </Text>
        {x.jenis === "rahinan" && x.libur && (
          <View style={gaya.tagLibur}>
            <Text style={gaya.tagLiburTeks}>{tr(x.libur)}</Text>
          </View>
        )}
        {kapanIni === tr("Hari ini") ? (
          // Rahinan/libur yang jatuh hari ini: penanda "Hari ini" yang jelas (besok/lusa tetap teks biasa).
          <PilHariIni kedip={kedipHariIni} gaya={gaya} />
        ) : (
          <Text style={gaya.kapan}>{kapanIni}</Text>
        )}
      </View>
      <Text style={gaya.judul} numberOfLines={1}>
        {x.jenis === "rahinan" ? eja(x.nama) : x.jenis === "libur" ? tr(x.nama) : x.nama}
      </Text>
      <Text style={[gaya.sub, ruangLainnya && { marginRight: 62 }]} numberOfLines={1}>{eja(x.sub)}</Text>
      </View>
      </View>
    </View>
  );

  // Bidang daftar: di bawah bilah atas, di atas dock. Mendatar: kolom kanan saja (ring kiri tidak tertutup).
  // Daftar bisa digulir sampai atas layar (pemilik 19 Des): lebih banyak kartu utuh terlihat sekaligus.
  const atasBidang = sisi.top + 6;
  const bawahBidang = mendatar ? bawah + TINGGI_DOCK_MENDATAR + 6 : bawah + 96;
  const kiriBidang = mendatar ? kiri : 0;
  const tinggiBidang = Math.max(200, tinggiLayar - atasBidang - bawahBidang);
  // Kolom kartu = tepat di posisi kartu tertutup (tanpa padding 16 di kiri-kanan tumpukan).
  // Layar redup daftar: persegi penuh dengan lubang seukuran dock (evenodd) supaya dock tetap terang.
  const kd = buka ? kotakDock() : null;
  const jalurRedup =
    `M0 0H${lebarLayar}V${tinggiLayar + 200}H0Z` +
    (kd
      ? (() => {
          const r = Math.min(kd.r, kd.h / 2, kd.w / 2);
          const { x, y, w: lw, h: lh } = kd;
          return `M${x + r} ${y}H${x + lw - r}A${r} ${r} 0 0 1 ${x + lw} ${y + r}V${y + lh - r}A${r} ${r} 0 0 1 ${x + lw - r} ${y + lh}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + lh - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
        })()
      : "");
  const lebarKolom = posisi ? posisi.w - 32 : Math.min(528, lebarLayar - kiriBidang - 32);
  const kiriKolom = posisi ? posisi.x + 16 - kiriBidang : Math.max(16, (lebarLayar - kiriBidang - lebarKolom) / 2);
  // Posisi istirahat daftar = ~3,5 kartu terlihat (pemilik 18 Des), digambar di gulir 0. Posisi tertutup = daftar
  // turun sejauh `angkat` px sampai kartu teratas menutupi kartu tertutup.
  const hitungLetak = (pos: typeof posisi) => {
    const yKartu = pos ? pos.y : tinggiLayar - bawahBidang - 100;
    const ruang = Math.max(0, Math.min(tinggiBidang - 120, yKartu - atasBidang));
    const naik = Math.min(ruang, Math.max(0, ruang - (tinggiBidang - 32 - 3.5 * (TINGGI_KARTU + 8))));
    const angkat = Math.max(0, naik - RUANG_PEGANGAN);
    const jarak = Math.max(SNAP_KARTU, angkat);
    return { ruangAtas: ruang - naik, rentang: { tutup: jarak, skala: angkat / jarak } };
  };
  const { ruangAtas, rentang: rentangIni } = hitungLetak(posisi);
  if (buka) rentang.current = rentangIni;
  const geserTurun = Animated.multiply(turun, rentangIni.skala);
  /** 0 = terlipat, 1 = mengembang penuh; selesai dalam 146 px pertama dari posisi tertutup. */
  const kembang = turun.interpolate({
    inputRange: [rentangIni.tutup - SNAP_KARTU, rentangIni.tutup],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  // Tumpukan bawah ala notifikasi iOS (pemilik 19 Des): kartu yang mendekati dock tidak terpotong garis kaku,
  // tapi mengecil dan menumpuk 2 lapis tipis di bawah kartu terakhir yang utuh, lalu terbuka penuh saat digulir.
  // Nilai `gulir` berjalan di JS, jadi transform ini dipasang di View dalam (bukan di View `gerakButir` yang native).
  const BATAS_TUMPUK = 30; // ruang di bawah kartu utuh terakhir untuk 2 lapis yang mengintip
  // Saat daftar ditarik ke bawah untuk menutup, kartu yang sampai di bawah ikut menyelip ke tumpukan (seperti saat
  // digulir), bukan terpotong lurus di atas dock (pemilik 21 Des).
  const gulirTumpuk = Animated.subtract(gulir, geserTurun);
  const tumpuk = (i: number) => {
    const l = letakButir[i];
    if (!l) return null;
    const y = ruangAtas + l.y; // posisi atas butir di dalam konten gulir
    const h = Math.max(1, l.h);
    const P = tinggiBidang - BATAS_TUMPUK - h; // posisi atas terendah bila butir masih utuh
    const g0 = y - P; // gulir saat butir tepat menyentuh batas
    const masukan = [g0 - 2 * h - 10000, g0 - 2 * h, g0 - h, g0];
    return {
      opacity: i < 3 ? 1 : gulirTumpuk.interpolate({ inputRange: [g0 - 2 * h, g0 - h, g0], outputRange: [0, 0.9, 1], extrapolate: 'clamp' }),
      transform: [
        {
          // Dua kartu di belakang kartu teratas sudah dilipat oleh `gerakButir`; tanpa pengali ini keduanya terangkat
          // dua kali dan mengintip di ATAS kartu teratas menjelang tertutup.
          translateY: Animated.multiply(
            gulirTumpuk.interpolate({
              inputRange: masukan,
              outputRange: [-(2 * h + 10000) + 22, -2 * h + 22, -h + 12, 0],
              extrapolateRight: 'clamp',
            }),
            i < 3 ? kembang : 1,
          ),
        },
        {
          scale: Animated.add(
            1,
            Animated.multiply(
              gulirTumpuk.interpolate({ inputRange: [g0 - 2 * h, g0 - h, g0], outputRange: [-0.12, -0.06, 0], extrapolate: 'clamp' }),
              i < 3 ? kembang : 1,
            ),
          ),
        },
      ],
    };
  };
  const catatLetak = (i: number) => (e: LayoutChangeEvent) => {
    const { y, height } = e.nativeEvent.layout;
    setLetakButir((lama) => (lama[i] && lama[i].y === y && lama[i].h === height ? lama : { ...lama, [i]: { y, h: height } }));
  };

  // Lapisan 1-3 mengembang dari tumpukan; sisanya muncul memudar sedikit setelahnya.
  // Terlipat: tepi bawah kartu ke-i mengintip i x 9 px di bawah kartu teratas, sama dengan 2 lapis di kartu tertutup.
  const lipat = (i: number) => {
    const l = letakButir[i];
    const l0 = letakButir[0];
    if (!i || !l || !l0) return -(i * TINGGI_LAPIS) + i * 9;
    return l0.h + i * 9 - (l.y + l.h) + (l.h * i * 0.05) / 2;
  };
  const gerakButir = (i: number) =>
    i < 3
      ? {
          zIndex: 10 - i,
          transform: [
            {
              translateY: kembang.interpolate({
                inputRange: [0, 1],
                outputRange: [lipat(i), 0],
              }),
            },
            {
              scale: kembang.interpolate({
                inputRange: [0, 1],
                outputRange: [1 - i * 0.05, 1],
              }),
            },
          ],
        }
      : {
          opacity: kembang.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0, 1] }),
          transform: [
            {
              translateY: kembang.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }),
            },
          ],
        };

  return (
    <>
      <View ref={sasaranKartu} collapsable={false} {...panBuka.panHandlers}>
      <Pressable
        ref={acuan}
        onPress={() => bukaDaftar()}
        onLayout={buka ? ukurUlang : undefined}
        accessibilityRole="button"
        accessibilityLabel={`${judul}: ${isi[0].nama}${isi[0].libur ? ` (${tr(isi[0].libur)})` : ""}. ${tr("Ketuk untuk membuka daftar rahinan")}`}
        style={({ pressed }) => [
          gaya.tumpuk,
          { paddingBottom: 18 },
          pressed && { opacity: 0.85 },
          buka && !pulih && { opacity: 0 },
        ]}
      >
        {/* Selalu 3 lapis: rahinan ini, ruang sponsor, rahinan berikutnya (tampak saat daftar dibuka). */}
        <View
          style={[gaya.lapis, { left: 22, right: 22, bottom: 0, opacity: 0.6 }]}
        />
        <View
          style={[
            gaya.lapis,
            { left: 11, right: 11, bottom: 9, opacity: 0.85 },
          ]}
        />
        {kartu(isi[0], kapan, true, false, true)}
        {/* Daftar selalu berisi 11 rahinan/libur (dalam ~400 hari selalu tercapai), jadi "+10 lainnya". */}
        <Text style={[gaya.lainnya, { bottom: 30 }]}>
          {tr("+{n} lainnya", { n: MAKS_ACARA - 1 })}
        </Text>
      </Pressable>
      </View>
      {/* Daftar melayang tanpa layar gelap: kartu tetap di tempatnya, lalu bisa digulir naik melewati ring. */}
      <Modal
        supportedOrientations={[...SEMUA_ORIENTASI]}
        visible={buka}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="none"
        onRequestClose={() => (lembar?.dariDaftar ? setLembar(null) : tutup())}
      >
        {/* Latar memudar rata di seluruh layar (bilah atas, ring, dock), hanya kartu yang terlihat (pemilik 19 Des).
            Lapis `pudar` (native) terpisah dari `kembang` (JS). */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pudar }]}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              // Redup hitam di kedua tema (terang tidak jadi layar putih penuh); maks 57% (pemilik 19 Des: 94% terlalu pekat).
              { opacity: kembang.interpolate({ inputRange: [0, 1], outputRange: [0, 0.57] }) },
            ]}
          >
            {/* Dock tetap terang (pemilik 21 Des): redup berlubang seukuran dock, bukan kotak penuh. */}
            <Svg width={lebarLayar} height={tinggiLayar + 200}>
              <Path d={jalurRedup} fill="#000000" fillRule="evenodd" />
            </Svg>
          </Animated.View>
        </Animated.View>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={tutup}
          accessibilityLabel={tr("Tutup daftar rahinan")}
        />
        {/* Area kosong di bawah tumpukan (tempat dock): ketuk = tutup */}
        <Pressable
          style={{ position: "absolute", left: kiriBidang, right: 0, bottom: 0, height: bawahBidang }}
          onPress={tutup}
          accessible={false}
        />
        <Animated.View
          style={{
            opacity: pudar,
            position: "absolute",
            top: atasBidang,
            left: kiriBidang,
            right: 0,
            height: tinggiBidang,
            overflow: "hidden",
          }}
          accessibilityViewIsModal
        >
          <Animated.View
            {...pan.panHandlers}
            style={[
              StyleSheet.absoluteFill,
              { transform: [{ translateY: geserTurun }] },
            ]}
          >
          <Animated.ScrollView
            ref={gulirRef as never}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: BATAS_TUMPUK + 12 }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: gulir } } }],
              {
                useNativeDriver: false,
                listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
                  posGulir.current = e.nativeEvent.contentOffset.y;
                },
              },
            )}
          >
            {/* Ruang kosong di atas kartu pertama (di depan ring): ketuk = tutup. */}
            <Pressable
              style={{ height: ruangAtas }}
              onPress={tutup}
              accessible={false}
            />
            <View
              style={{
                marginLeft: kiriKolom,
                width: lebarKolom,
                gap: 8,
              }}
            >
              {(penuh ? daftar : daftar.slice(0, KARTU_AWAL)).map((b, i) => (
                <Animated.View
                  key={b.jenis === "sponsor" ? b.kunci : `${b.j}-${b.x.nama}-${i}`}
                  style={[gerakButir(i), { zIndex: 100 - i }]}
                  onLayout={catatLetak(i)}
                >
                  {/* Alas pekat: kartu yang menumpuk di belakang tidak tembus lewat kartu di depannya. */}
                  <Animated.View style={[{ backgroundColor: w.bg, borderRadius: 18 }, tumpuk(i)]}>
                  {b.jenis === "sponsor" ? (
                    // Latar pekat: ring di belakang tidak tembus lewat ruang sponsor yang masih kosong.
                    <View style={{ backgroundColor: w.bg, borderRadius: 18 }}>
                      <RuangSponsor />
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityHint={tr("Buka penjelasan singkat")}
                      onPress={() => bukaLembar(b.x, b.j)}
                    >
                      {kartu(b.x, b.kapan, true, i === 0)}
                    </Pressable>
                  )}
                  </Animated.View>
                </Animated.View>
              ))}
              {penuh && <Animated.View style={{ opacity: kembang, alignItems: "center", paddingTop: 6, zIndex: 0 }} onLayout={catatLetak(daftar.length)}>
                <Animated.View style={tumpuk(daftar.length)}>
                <Pressable
                  onPress={() => {
                    tutupLangsung();
                    bukaFitur("/fitur/rahinan", null);
                  }}
                  style={gaya.tombolSetahun}
                  accessibilityRole="button"
                >
                  <Text style={gaya.tombolSetahunTeks}>{tr("Lihat Rahinan setahun")} ›</Text>
                </Pressable>
                </Animated.View>
              </Animated.View>}
            </View>
          </Animated.ScrollView>
          </Animated.View>
        </Animated.View>
        {/* Lembar penjelasan dari daftar: di atas daftar, daftar tetap di posisinya. */}
        {lembar?.dariDaftar && <LembarRahinan diDaftar />}
      </Modal>
    </>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    tumpuk: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
      paddingHorizontal: 16,
    },
    lapis: {
      position: "absolute",
      height: 24,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      backgroundColor: w.garis2,
      borderWidth: 1,
      borderColor: w.garis3,
      marginHorizontal: 16,
    },
    bayang: {
      shadowColor: "#000",
      // Terang: bayangan tipis saja (pemilik 18 Des: kurangi gradasi, bersih & nyaman di mata).
      shadowOpacity: t.terang ? 0.08 : 0.25,
      shadowRadius: 9,
      shadowOffset: { width: 0, height: 6 },
    },
    kartu: {
      paddingHorizontal: 14,
      paddingTop: 11,
      paddingBottom: 12,
      borderRadius: 18,
      backgroundColor: w.kartu,
      borderWidth: 1,
      borderColor: w.garis2,
    },
    kepala: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 2,
      minHeight: 26,
    },
    barisIsi: { flexDirection: "row", alignItems: "center", gap: 12 },
    lencana: {
      width: 52,
      height: 52,
      borderRadius: 14,
      backgroundColor: t.terang ? w.garis : w.garis2,
      alignItems: "center",
      justifyContent: "center",
    },
    label: { fontSize: t.fs(11.5), letterSpacing: 0.7, color: w.abu },
    kapan: { marginLeft: "auto", fontSize: t.fs(12), color: w.abu },
    hariIni: {
      marginLeft: "auto",
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 99,
      backgroundColor: w.kuning,
    },
    hariIniTeks: { fontSize: t.fs(11.5), fontWeight: "700", color: w.gelapTeks },
    tagLibur: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: w.tilem,
    },
    tagLiburTeks: { fontSize: t.fs(10.5), fontWeight: "600", color: w.tilem },
    judul: { fontSize: t.fs(15), fontWeight: "600", color: w.fg, marginTop: 1 },
    sub: { fontSize: t.fs(13), color: w.abu, marginTop: 1 },
    lainnya: {
      position: "absolute",
      right: 28,
      fontSize: t.fs(11),
      color: t.terang ? w.fg2 : w.amber,
    },
    jari: {
      position: "absolute",
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: w.amber,
      borderWidth: 2,
      borderColor: "#F5F1E8",
      shadowColor: "#000",
      shadowOpacity: 0.3,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
    },
    petunjukTutup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: w.kuning,
      borderRadius: 14,
      paddingHorizontal: 10,
      paddingVertical: 5,
      maxWidth: "82%",
    },
    petunjukGaris: { width: 16, height: 4, borderRadius: 2, backgroundColor: "#000000" },
    petunjukTeks: { color: "#000000", fontSize: t.fs(12.5), fontWeight: "600", flexShrink: 1 },
    peganganKartu: {
      position: "absolute",
      top: 7,
      alignSelf: "center",
      width: 36,
      height: 5,
      borderRadius: 3,
      backgroundColor: w.garis3,
    },
    tombolSetahun: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: w.amber,
      backgroundColor: w.bg,
    },
    tombolSetahunTeks: { color: w.aksenTeks, fontSize: t.fs(14), fontWeight: "600" },
  });
};
