import * as Clipboard from "expo-clipboard";
import { useEffect, useRef, useState } from "react";
import { Animated, Text, View } from "react-native";
import { useGetar } from "@/getar";
import { LayarFitur } from "@/komponen/LayarFitur";
import { Baris, Catatan, JudulBagian, Kelompok } from "@/komponen/ui";
import { useTema } from "@/tema";
import { tr } from "@/bahasa";

/** Rekening Dukung. null = belum diumumkan (bagian transfer tidak tampil). */
const REKENING: {
  bank: string;
  nomor: string;
  nomorTampil: string;
  atasNama?: string;
} | null = {
  bank: "BCA",
  nomor: "6115519038",
  nomorTampil: "611 551 9038",
  atasNama: "GEDE ERIK CAHYADI",
};

/** Pil kuning "✓ Tersalin" yang memantul (sama dengan "✓ Siap" di Pengaturan). */
function PilTersalin({ pantul }: { pantul: Animated.Value }) {
  const t = useTema();
  return (
    <Animated.View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 14,
        backgroundColor: t.w.amber,
        transform: [{ scale: pantul }],
      }}
    >
      <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(14), fontWeight: "800" }}>✓</Text>
      <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(14), fontWeight: "700" }}>{tr("Tersalin")}</Text>
    </Animated.View>
  );
}

export default function Dukung() {
  const t = useTema();
  const getar = useGetar();
  const [status, setStatus] = useState("");
  // Umpan balik salin (pemilik 18 Des): baris berubah jadi "✓ Tersalin" memantul + getar, lalu kembali.
  const [tersalin, setTersalin] = useState(false);
  const pantul = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!tersalin) return;
    const w = setTimeout(() => setTersalin(false), 2200);
    return () => clearTimeout(w);
  }, [tersalin]);
  const salin = (teks: string) =>
    Clipboard.setStringAsync(teks)
      .then(() => {
        setStatus("");
        setTersalin(true);
        getar("ketuk");
        if (!t.gerak) return;
        pantul.setValue(0.6);
        Animated.spring(pantul, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
      })
      .catch(() => setStatus(tr("Gagal menyalin teks di perangkat ini.")));
  return (
    <LayarFitur
      judul="Dukung Bli Bali"
      sub="Sukarela, semua fitur tetap gratis"
    >
      <View
        style={{
          backgroundColor: t.w.kartu,
          borderRadius: 14,
          padding: 16,
          marginTop: 12,
        }}
      >
        <Text
          style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(23) }}
        >
          {tr(
            "Kalender Bali ini gratis untuk semua. Kalau aplikasi ini bermanfaat untuk Anda dan keluarga, Anda bisa ikut mendukung pengembangannya. Setiap dukungan membantu kami menjaga data tetap akurat dan menambah fitur baru. Suksma!",
          )}
        </Text>
      </View>
      {REKENING && (
        <>
          <JudulBagian>Dukung lewat transfer</JudulBagian>
          <Kelompok>
            <Baris
              judul={REKENING.bank}
              sub={
                REKENING.atasNama
                  ? `${REKENING.nomorTampil} · a.n. ${REKENING.atasNama}`
                  : REKENING.nomorTampil
              }
            />
            <Baris
              judul="Salin nomor rekening"
              chevron={!tersalin}
              kanan={tersalin ? <PilTersalin pantul={pantul} /> : undefined}
              aksesLabel={tersalin ? tr("Nomor tersalin.") : undefined}
              akhir
              onPress={() => salin(REKENING.nomor)}
            />
          </Kelompok>
        </>
      )}
      {status ? <Catatan>{status}</Catatan> : null}
      {!REKENING && (
        <Catatan>
          Cara mendukung (rekening) akan diumumkan saat peluncuran.
        </Catatan>
      )}
    </LayarFitur>
  );
}
