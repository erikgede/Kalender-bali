import { useMemo, useState } from "react";
import {
  useWindowDimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hitungHari, tambahHari, type HariBali, type Tanggal } from "@/mesin";
import { useGaya, useTema, type Tema } from "@/tema";
import { useEja, usePengaturan } from "@/state/pengaturan";
import { useKalender } from "@/state/kalender";
import { IkonLonceng } from "./Ikon";
import { RuangSponsor } from "./RuangSponsor";
import { kunciPenjelasan } from "@/penjelasan/isi";
import { TINGGI_DOCK_MENDATAR, useTataLetak } from "@/tata-letak";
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
  /** 'rahinan' = kartu rahinan (boleh berlabel libur), 'libur' = kartu libur nasional/cuti bersama saja. */
  jenis: "rahinan" | "libur";
  /** Label merah bila hari itu libur nasional atau cuti bersama. */
  libur?: "Libur nasional" | "Cuti bersama";
}

/**
 * Rahinan + libur pada satu hari, untuk tumpukan kartu. Libur yang sama dengan rahinan (mis. Nyepi)
 * tidak dibuat kartu kedua: kartu rahinannya diberi label libur.
 */
export function acaraHari(
  x: HariBali,
  denganLibur: boolean,
  sub: string,
): Acara[] {
  const out: Acara[] = x.rahinan.map((r) => ({
    nama: r.nama,
    sub,
    jenis: "rahinan",
  }));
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
      out.push({ nama: l.nama, sub, jenis: "libur", libur: label });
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

/** Kartu rahinan di bawah ring: rahinan hari itu, atau rahinan berikutnya dalam 60 hari. */
export function KartuRahinan({ hari, geser, lihatRing }: Props) {
  const [buka, setBuka] = useState(false);
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const bhs = bahasaAktif();
  const bawah = useSafeAreaInsets().bottom;
  const { mendatar, kiri, tepiKanan } = useTataLetak();
  const tinggiLayar = useWindowDimensions().height;
  const terbukaLangsung = mendatar && tinggiLayar >= 600;
  const { indikatorLibur } = usePengaturan();
  const { setLembar } = useKalender();
  const { judul, kapan, isi, k } = useMemo(() => {
    const ini = acaraHari(
      hari,
      indikatorLibur,
      `${hari.wewaran[6]} ${hari.wewaran[4]}, wuku ${hari.wuku}`,
    );
    if (ini.length) {
      const adaRahinan = hari.rahinan.length > 0;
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
      );
      if (a.length)
        return {
          judul: tr(
            x.rahinan.length ? "Rahinan berikutnya" : "Libur berikutnya",
          ),
          kapan: k === 1 ? tr("Besok") : tr("{n} hari lagi", { n: k }),
          isi: a,
          k,
        };
    }
    return { judul: "", kapan: "", isi: [] as Acara[], k: 0 };
  }, [hari, geser, bhs, indikatorLibur]);

  // Rahinan/libur berikutnya sesudah hari di atas (untuk daftar yang dibuka).
  const lanjut = useMemo(() => {
    if (!isi.length) return null;
    for (let j = k + 1; j <= k + 60; j++) {
      const x = hitungHari(tambahHari(hari.tanggal as Tanggal, j));
      const a = acaraHari(
        x,
        indikatorLibur,
        `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`,
      );
      if (a.length)
        return {
          j,
          kapan: j === 1 ? tr("Besok") : tr("{n} hari lagi", { n: j }),
          isi: a,
        };
    }
    return null;
  }, [hari, isi, k, bhs, indikatorLibur]);

  if (!isi.length) return null;
  const bukaLembar = (x: Acara, j: number) => {
    setBuka(false);
    setLembar({
      nama: x.nama,
      kunci: x.jenis === "libur" ? kunciPenjelasan(x.nama, true) : undefined,
      tanggal: tambahHari(hari.tanggal as Tanggal, j),
      libur: x.libur,
      lihatRing,
    });
  };
  const lain = isi.length - 1 + (lanjut?.isi.length ?? 0);

  const kartu = (
    x: (typeof isi)[number],
    bayang?: boolean,
    kapanLain?: string,
  ) => (
    <View style={[gaya.kartu, bayang && gaya.bayang]}>
      <View style={gaya.kepala}>
        <View
          style={[
            gaya.lencana,
            x.jenis === "libur" && { backgroundColor: w.tilem },
          ]}
        >
          <IkonLonceng warna={x.jenis === "libur" ? "#FFFFFF" : w.gelapTeks} />
        </View>
        <Text style={gaya.label}>
          {x.jenis === "libur"
            ? tr(x.libur ?? "Libur nasional").toUpperCase()
            : tr("RAHINAN")}
        </Text>
        {x.jenis === "rahinan" && x.libur && (
          <View style={gaya.tagLibur}>
            <Text style={gaya.tagLiburTeks}>{tr(x.libur)}</Text>
          </View>
        )}
        <Text style={gaya.kapan}>{kapanLain ?? kapan}</Text>
      </View>
      <Text style={gaya.judul}>
        {x.jenis === "libur" ? tr(x.nama) : eja(x.nama)}
      </Text>
      <Text style={gaya.sub}>{eja(x.sub)}</Text>
    </View>
  );

  const daftar = (
    <>
            {isi.map((x, i) => (
              <View key={x.nama} style={{ gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityHint={tr("Buka penjelasan singkat")}
                  onPress={() => bukaLembar(x, k)}
                >
                  {kartu(x)}
                </Pressable>
                {i === 0 && <RuangSponsor />}
              </View>
            ))}
            {lanjut?.isi.map((x) => (
              <Pressable
                key={`l-${x.nama}`}
                accessibilityRole="button"
                accessibilityHint={tr("Buka penjelasan singkat")}
                onPress={() => bukaLembar(x, lanjut.j)}
              >
                {kartu(x, false, lanjut.kapan)}
              </Pressable>
            ))}
    </>
  );

  // Layar lebar & tinggi (web desktop, tablet mendatar): daftar langsung terbuka di kolom kanan.
  // HP mendatar (pendek) tetap tumpukan tertutup, ketuk untuk membuka.
  if (terbukaLangsung)
    return (
      <View style={[gaya.dialog, gaya.terbuka]}>
        <View style={gaya.dialogKepala}>
          <Text style={gaya.dialogJudul}>{judul}</Text>
        </View>
        <ScrollView style={{ maxHeight: Math.max(160, tinggiLayar * 0.62) }} contentContainerStyle={{ gap: 8 }}>
          {daftar}
        </ScrollView>
      </View>
    );

  return (
    <>
      <Pressable
        onPress={() => setBuka(true)}
        accessibilityRole="button"
        accessibilityLabel={`${judul}: ${isi[0].nama}${isi[0].libur ? ` (${tr(isi[0].libur)})` : ""}. ${tr("Ketuk untuk membuka daftar rahinan")}`}
        style={({ pressed }) => [
          gaya.tumpuk,
          { paddingBottom: 18 },
          pressed && { opacity: 0.85 },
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
        {kartu(isi[0], true)}
        {lain > 0 && (
          <Text style={[gaya.lainnya, { bottom: 30 }]}>
            {tr("+{n} lainnya", { n: lain })}
          </Text>
        )}
      </Pressable>
      {/* Daftar rahinan = lapisan melayang di atas dock; tata letak di belakangnya tidak bergeser. */}
      <Modal
        visible={buka}
        transparent
        animationType={t.gerak ? "fade" : "none"}
        onRequestClose={() => setBuka(false)}
      >
        {/* Mendatar: daftar terbuka di kolom kanan saja; ring di kiri tetap terlihat (tidak diredupkan). */}
        <Pressable
          style={[gaya.redup, mendatar && { left: kiri }]}
          onPress={() => setBuka(false)}
          accessibilityLabel={tr("Tutup daftar rahinan")}
        />
        {mendatar && (
          <Pressable
            style={[gaya.redup, { right: undefined, width: kiri, backgroundColor: "transparent" }]}
            onPress={() => setBuka(false)}
            accessible={false}
          />
        )}
        <View
          style={[
            gaya.dialog,
            mendatar
              ? { left: kiri + 12, right: tepiKanan, bottom: bawah + TINGGI_DOCK_MENDATAR + 6 }
              : { bottom: bawah + 104 },
          ]}
          accessibilityViewIsModal
        >
          <View style={gaya.dialogKepala}>
            <Text style={gaya.dialogJudul}>{judul}</Text>
            <Pressable
              onPress={() => setBuka(false)}
              style={gaya.ciutkan}
              accessibilityRole="button"
            >
              <Text style={gaya.ciutkanTeks}>{tr("Ciutkan")}</Text>
            </Pressable>
          </View>
          <ScrollView
            style={{
              maxHeight: mendatar ? Math.max(120, tinggiLayar - bawah - TINGGI_DOCK_MENDATAR - 80) : 420,
            }}
            contentContainerStyle={{ gap: 8 }}
          >
            {daftar}
          </ScrollView>
        </View>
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
      shadowOpacity: 0.25,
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
    },
    lencana: {
      width: 20,
      height: 20,
      borderRadius: 6,
      backgroundColor: w.amber,
      alignItems: "center",
      justifyContent: "center",
    },
    label: { fontSize: t.fs(11.5), letterSpacing: 0.7, color: w.abu },
    kapan: { marginLeft: "auto", fontSize: t.fs(12), color: w.abu },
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
      color: w.amber,
    },
    redup: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
    },
    dialog: {
      position: "absolute",
      left: 12,
      right: 12,
      maxWidth: 560,
      alignSelf: "center",
      marginHorizontal: "auto",
      padding: 10,
      paddingTop: 12,
      borderRadius: 24,
      backgroundColor: w.bg,
      borderWidth: 1,
      borderColor: w.garis3,
    },
    terbuka: { position: "relative", left: undefined, right: undefined, width: "100%", marginHorizontal: 0 },
    dialogKepala: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 6,
      paddingBottom: 6,
    },
    dialogJudul: { color: w.fg2, fontSize: t.fs(13), fontWeight: "600" },
    ciutkan: {
      height: 28,
      paddingHorizontal: 12,
      borderRadius: 99,
      backgroundColor: w.garis2,
      justifyContent: "center",
    },
    ciutkanTeks: { color: w.fg, fontSize: t.fs(12.5) },
  });
};
